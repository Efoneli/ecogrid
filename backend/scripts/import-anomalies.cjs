
require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const { parse } = require("csv-parse/sync");

const IMPORT_SOURCE = "ecogrid_anomaly_v2";

const OUTPUT_DIR = path.resolve(
  __dirname,
  "../../ml-engine/outputs",
);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  connectionTimeoutMillis: 15000,
});

function readJson(filename) {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        OUTPUT_DIR,
        "metrics",
        filename,
      ),
      "utf8",
    ),
  );
}

function readDetections() {
  const content = fs.readFileSync(
    path.join(
      OUTPUT_DIR,
      "predictions",
      "final_detected_anomalies.csv",
    ),
    "utf8",
  );

  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true,
  });
}

async function main() {
  console.log("=".repeat(60));
  console.log("ECOGRID ANOMALY DATA IMPORT");
  console.log("=".repeat(60));

  const summary = readJson(
    "final_anomaly_summary.json",
  );

  const metrics = readJson(
    "final_anomaly_metrics.json",
  );

  const detections = readDetections();

  if (
    detections.length !==
    summary.total_detected_anomalies
  ) {
    throw new Error(
      "Detection count does not match summary",
    );
  }

  if (
    metrics.selected_model !==
    summary.selected_model
  ) {
    throw new Error(
      "Selected model mismatch",
    );
  }

  const uniqueReadings = new Set();

  for (const row of detections) {
    const timestamp = new Date(row.timestamp);

    if (Number.isNaN(timestamp.getTime())) {
      throw new Error(
        `Invalid timestamp: ${row.timestamp}`,
      );
    }

    const key =
      `${row.device_id}|${timestamp.toISOString()}`;

    if (uniqueReadings.has(key)) {
      throw new Error(
        `Duplicate detection: ${key}`,
      );
    }

    uniqueReadings.add(key);

    if (
      !Number.isFinite(Number(row.anomaly_score))
    ) {
      throw new Error("Invalid anomaly score");
    }

    if (
      !["low", "medium", "high"].includes(
        row.severity,
      )
    ) {
      throw new Error(
        `Invalid severity: ${row.severity}`,
      );
    }

    if (
      row.detection_method !==
      summary.selected_model
    ) {
      throw new Error(
        "Detection method mismatch",
      );
    }
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    console.log("Connected to EcoGrid database");

    // Remove only previous imports belonging
    // to this historical contextual detector.
    await client.query(
      `
      DELETE FROM anomalies AS a
      USING energy_readings AS r
      WHERE a.reading_id = r.id
      AND r.data_source = 'historical_simulation'
      AND a.detection_method = $1
      AND a.description LIKE $2
      `,
      [
        summary.selected_model,
        `[${IMPORT_SOURCE}]%`,
      ],
    );

    await client.query(
      `
      DELETE FROM anomaly_model_experiments
      WHERE parameters->>'importSource' = $1
      `,
      [IMPORT_SOURCE],
    );

    // Temporary staging table makes matching
    // readings efficient and transactional.
    await client.query(`
      CREATE TEMP TABLE anomaly_import_stage (
        device_id TEXT NOT NULL,
        reading_timestamp TIMESTAMPTZ NOT NULL,
        anomaly_type TEXT NOT NULL,
        severity TEXT NOT NULL,
        anomaly_score DOUBLE PRECISION NOT NULL,
        detection_method TEXT NOT NULL,
        description TEXT NOT NULL
      ) ON COMMIT DROP
    `);

    const batchSize = 250;

    for (
      let offset = 0;
      offset < detections.length;
      offset += batchSize
    ) {
      const batch = detections.slice(
        offset,
        offset + batchSize,
      );

      const values = [];

      const placeholders = batch.map(
        (row, index) => {
          const start = index * 7;

          values.push(
            row.device_id,
            new Date(
              row.timestamp,
            ).toISOString(),
            row.anomaly_type,
            row.severity,
            Number(row.anomaly_score),
            row.detection_method,
            `[${IMPORT_SOURCE}] ${row.description}`,
          );

          return `(
            $${start + 1},
            $${start + 2},
            $${start + 3},
            $${start + 4},
            $${start + 5},
            $${start + 6},
            $${start + 7}
          )`;
        },
      );

      await client.query(
        `
        INSERT INTO anomaly_import_stage (
          device_id,
          reading_timestamp,
          anomaly_type,
          severity,
          anomaly_score,
          detection_method,
          description
        )
        VALUES ${placeholders.join(",")}
        `,
        values,
      );
    }

    // Ensure every exported anomaly has exactly
    // one corresponding historical reading.
    const matching = await client.query(`
      SELECT COUNT(*)::int AS count
      FROM anomaly_import_stage AS s
      JOIN energy_readings AS r
        ON r.device_id = s.device_id
        AND r.timestamp = s.reading_timestamp
        AND r.data_source = 'historical_simulation'
    `);

    const matchedCount = matching.rows[0].count;

    if (matchedCount !== detections.length) {
      throw new Error(
        `Expected ${detections.length} matching ` +
        `readings but found ${matchedCount}`,
      );
    }

    const inserted = await client.query(`
      INSERT INTO anomalies (
        reading_id,
        anomaly_type,
        severity,
        description,
        anomaly_score,
        detection_method
      )
      SELECT
        r.id,
        s.anomaly_type,
        s.severity,
        s.description,
        s.anomaly_score,
        s.detection_method
      FROM anomaly_import_stage AS s
      JOIN energy_readings AS r
        ON r.device_id = s.device_id
        AND r.timestamp = s.reading_timestamp
        AND r.data_source = 'historical_simulation'
    `);

    console.log(
      `Imported ${inserted.rowCount} anomaly records`,
    );

    let experimentCount = 0;

    for (
      const [modelName, result]
      of Object.entries(metrics.models)
    ) {
      const test = result.test;
      const cm = test.confusion_matrix;

      const selected =
        modelName === metrics.selected_model;

      const parameters = {
        importSource: IMPORT_SOURCE,
        syntheticData: true,
        exploratoryFollowup:
          modelName.startsWith("Contextual"),

        thresholdQuantile:
          result.threshold_quantile,

        validation: result.validation,

        test: result.test,

        thresholdSearch:
          result.threshold_search,

        ...(selected
          ? {
              summary,
              finalMetrics: metrics,
            }
          : {}),
      };

      await client.query(
        `
        INSERT INTO anomaly_model_experiments (
          model_name,
          experiment_type,
          selected,
          precision,
          recall,
          f1_score,
          roc_auc,
          average_precision,
          false_positive_rate,
          validation_f1,
          true_positive,
          true_negative,
          false_positive,
          false_negative,
          threshold,
          training_time_seconds,
          parameters
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10,
          $11, $12, $13, $14,
          $15, $16, $17::jsonb
        )
        `,
        [
          modelName,

          modelName.startsWith("Contextual")
            ? "contextual"
            : "original",

          selected,
          test.precision,
          test.recall,
          test.f1,
          test.roc_auc,
          test.average_precision,
          test.false_positive_rate,
          result.validation.f1,
          cm.true_positive,
          cm.true_negative,
          cm.false_positive,
          cm.false_negative,
          result.threshold,
          result.training_time_seconds ?? null,
          JSON.stringify(parameters),
        ],
      );

      experimentCount++;
    }

    await client.query("COMMIT");

    console.log("\nIMPORT SUMMARY");

    console.log(
      `Anomaly records: ${inserted.rowCount}`,
    );

    console.log(
      `Model experiments: ${experimentCount}`,
    );

    console.log(
      `Selected model: ${metrics.selected_model}`,
    );

    console.log(
      "\nAnomaly import completed successfully.",
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((error) => {
    console.error(
      "\nAnomaly import failed:",
      error,
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });