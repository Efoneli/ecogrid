
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const OUTPUTS_DIR = path.resolve(
  __dirname,
  '../../ml-engine/outputs',
);

const METRICS_DIR = path.join(
  OUTPUTS_DIR,
  'metrics',
);

const PREDICTIONS_DIR = path.join(
  OUTPUTS_DIR,
  'predictions',
);

const IMPORT_SOURCE = 'ecogrid_forecasting_v1';

function readJson(directory, filename) {
  return JSON.parse(
    fs.readFileSync(
      path.join(directory, filename),
      'utf8',
    ),
  );
}

// These generated CSV files contain simple,
// unquoted numeric and timestamp fields.
function readCsv(directory, filename) {
  const content = fs.readFileSync(
    path.join(directory, filename),
    'utf8',
  ).trim();

  const [header, ...lines] = content.split(/\r?\n/);

  const columns = header.split(',');

  return lines.filter(Boolean).map((line) => {
    const values = line.split(',');

    if (values.length !== columns.length) {
      throw new Error(`Invalid CSV row in ${filename}`);
    }

    return Object.fromEntries(
      columns.map((column, index) => [
        column,
        values[index],
      ]),
    );
  });
}

function toNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`Invalid numeric value: ${value}`);
  }

  return number;
}

async function insertExperiment(client, experiment) {
  await client.query(
    `
      INSERT INTO model_experiments (
        model_name,
        mae,
        rmse,
        r2,
        training_time_seconds,
        training_samples,
        testing_samples,
        parameters
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
    `,
    [
      experiment.modelName,
      experiment.mae,
      experiment.rmse,
      experiment.r2,
      experiment.trainingTimeSeconds ?? null,
      experiment.trainingSamples ?? null,
      experiment.testingSamples ?? null,
      JSON.stringify(experiment.parameters),
    ],
  );
}

async function main() {
  console.log('='.repeat(60));
  console.log('ECOGRID FORECASTING DATA IMPORT');
  console.log('='.repeat(60));

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required');
  }

  const forecast = readJson(
    PREDICTIONS_DIR,
    'future_forecast.json',
  );

  const forecastingMetrics = readJson(
    METRICS_DIR,
    'forecasting_metrics.json',
  );

  const dayAheadMetrics = readJson(
    METRICS_DIR,
    'day_ahead_metrics.json',
  );

  const validation = readJson(
    METRICS_DIR,
    'forecast_validation.json',
  );

  const featureSummary = readJson(
    METRICS_DIR,
    'feature_summary.json',
  );

  const featureImportance = readCsv(
    METRICS_DIR,
    'feature_importance.csv',
  ).map((row) => ({
    feature: row.feature,
    importance: toNumber(row.importance),
  }));

  const backtest = readCsv(
    PREDICTIONS_DIR,
    'validated_day_ahead_backtest.csv',
  ).map((row) => ({
    window: toNumber(row.window),
    timestamp: new Date(
      row.timestamp.replace(' ', 'T'),
    ).toISOString(),
    horizonStep: toNumber(row.horizon_step),
    actualKw: toNumber(row.actual_kw),
    modelKw: toNumber(row.model_kw),
    persistenceKw: toNumber(row.persistence_kw),
    dailyNaiveKw: toNumber(row.seasonal_naive_kw),
    weeklyNaiveKw: toNumber(row.weekly_naive_kw),
  }));

  const summary = forecast.summary;

  if (forecast.forecast.length !== 96) {
    throw new Error('Expected 96 forecast intervals');
  }

  if (backtest.length !== 1152) {
    throw new Error('Expected 1,152 backtest observations');
  }

  const timestamps = new Set(
    forecast.forecast.map((row) =>
      new Date(row.timestamp).toISOString(),
    ),
  );

  if (timestamps.size !== 96) {
    throw new Error('Duplicate forecast timestamps');
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 10000,
  });

  let client;

  try {
    client = await pool.connect();

    console.log('Connected to EcoGrid database');

    await client.query('BEGIN');

    // Replace only previously imported experiment records.
    await client.query(
      `
        DELETE FROM model_experiments
        WHERE parameters->>'importSource' = $1
      `,
      [IMPORT_SOURCE],
    );

    // Replace forecasts for this model and forecast period.
    await client.query(
      `
        DELETE FROM energy_forecasts
        WHERE model_name = $1
          AND forecast_timestamp >= $2
          AND forecast_timestamp <= $3
      `,
      [
        summary.model,
        summary.forecast_start,
        summary.forecast_end,
      ],
    );

    console.log('Importing energy demand forecasts...');

    for (const row of forecast.forecast) {
      await client.query(
        `
          INSERT INTO energy_forecasts (
            forecast_timestamp,
            model_name,
            predicted_demand_kwh,
            actual_demand_kwh
          )
          VALUES ($1, $2, $3, $4)
        `,
        [
          row.timestamp,
          summary.model,
          toNumber(row.predicted_demand_kwh),
          null,
        ],
      );
    }

    console.log('Imported 96 forecast intervals');

    // Import the 15-minute forecasting experiment.
    for (const [name, result] of Object.entries(
      forecastingMetrics.models,
    )) {
      await insertExperiment(client, {
        modelName: name,
        mae: result.test.mae,
        rmse: result.test.rmse,
        r2: result.test.r2,
        trainingTimeSeconds:
          result.training_time_seconds,
        trainingSamples:
          name === 'Persistence'
            ? null
            : forecastingMetrics.dataset.training,
        testingSamples:
          forecastingMetrics.dataset.testing,
        parameters: {
          importSource: IMPORT_SOURCE,
          experimentType: 'one_step_ahead',
          forecastHorizonMinutes: 15,
          metricUnit: 'kW',
          syntheticData: true,
          dataSource: 'historical_simulation',
          mape: result.test.mape,
          validation: result.validation,
          test: result.test,
          selected:
            name === forecastingMetrics.best_model,
        },
      });
    }

    console.log('Imported 3 one-step model experiments');

    // Import the extended day-ahead experiment.
    for (const [name, result] of Object.entries(
      validation.models,
    )) {
      const isSelected = name === summary.model;

      await insertExperiment(client, {
        modelName: name,
        mae: result.mae,
        rmse: result.rmse,
        r2: result.r2,
        trainingTimeSeconds: isSelected
          ? forecastingMetrics.models[name]
              .training_time_seconds
          : null,
        trainingSamples: isSelected
          ? forecastingMetrics.dataset.training
          : null,
        testingSamples:
          validation.evaluated_predictions,
        parameters: {
          importSource: IMPORT_SOURCE,
          experimentType: 'day_ahead',
          forecastHorizonHours: 24,
          metricUnit: 'kW',
          syntheticData: true,
          dataSource: 'historical_simulation',
          mape: result.mape,
          selected: isSelected,
          testWindows: validation.test_windows,
          ...(isSelected
            ? {
                forecastSummary: summary,
                historical: forecast.historical,
                featureImportance,
                featureSummary,
                forecastingMetrics,
                dayAheadMetrics,
                validation,
                backtest,
              }
            : {}),
        },
      });
    }

    console.log('Imported 4 day-ahead model experiments');

    await client.query('COMMIT');

    console.log('\nIMPORT SUMMARY');
    console.log('Forecast intervals: 96');
    console.log('One-step experiments: 3');
    console.log('Day-ahead experiments: 4');
    console.log('Backtest observations: 1152');
    console.log(`Selected model: ${summary.model}`);

    console.log(
      '\nForecasting import completed successfully.',
    );
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }

    throw error;
  } finally {
    if (client) {
      client.release();
    }

    await pool.end();
  }
}

main().catch((error) => {
  console.error('Forecasting import failed:', error);
  process.exitCode = 1;
});