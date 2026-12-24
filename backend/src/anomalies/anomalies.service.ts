
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import {
  and,
  eq,
  desc,
  gte,
  lte,
  like,
  sql,
  count,
  type SQL,
} from 'drizzle-orm';

import { DatabaseService } from
  '../database/database.provider.js';

import {
  anomalies,
  anomalyModelExperiments,
  energyReadings,
  devices,
  buildings,
} from '../database/schema.js';

import type {
  AnomalyFilters,
  AnomalyExperimentParameters,
} from './anomalies.types.js';

const IMPORT_SOURCE = 'ecogrid_anomaly_v2';

@Injectable()
export class AnomaliesService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  private get db() {
    return this.database.db;
  }

  private importCondition() {
    return and(
      eq(
        energyReadings.dataSource,
        'historical_simulation',
      ),
      like(
        anomalies.description,
        `[${IMPORT_SOURCE}]%`,
      ),
    );
  }

  private async getMetadata() {
    const rows = await this.db
      .select()
      .from(anomalyModelExperiments)
      .where(
        and(
          eq(
            anomalyModelExperiments.selected,
            true,
          ),
          sql`
            ${anomalyModelExperiments.parameters}
            ->>'importSource' = ${IMPORT_SOURCE}
          `,
        ),
      )
      .orderBy(
        desc(anomalyModelExperiments.createdAt),
      )
      .limit(1);

    const experiment = rows[0];

    if (!experiment) {
      throw new NotFoundException(
        'Anomaly model metadata not found. ' +
        'Run the anomaly import script.',
      );
    }

    const parameters =
      experiment.parameters as
        AnomalyExperimentParameters;

    if (
      !parameters?.summary ||
      !parameters?.finalMetrics
    ) {
      throw new NotFoundException(
        'Incomplete anomaly model metadata',
      );
    }

    return {
      experiment,
      summary: parameters.summary,
      metrics: parameters.finalMetrics,
    };
  }

  private buildFilters(
    filters: AnomalyFilters,
  ) {
    const conditions: SQL[] = [];

    const importCondition =
      this.importCondition();

    if (importCondition) {
      conditions.push(importCondition);
    }

    if (filters.deviceId) {
      conditions.push(
        eq(
          energyReadings.deviceId,
          filters.deviceId,
        ),
      );
    }

    if (filters.buildingType) {
      conditions.push(
        eq(
          buildings.buildingType,
          filters.buildingType,
        ),
      );
    }

    if (filters.severity) {
      conditions.push(
        eq(
          anomalies.severity,
          filters.severity,
        ),
      );
    }

    if (filters.anomalyType) {
      conditions.push(
        eq(
          anomalies.anomalyType,
          filters.anomalyType,
        ),
      );
    }

    let start: Date | undefined;
    let end: Date | undefined;

    if (filters.startDate) {
      start = new Date(filters.startDate);

      if (Number.isNaN(start.getTime())) {
        throw new BadRequestException(
          'Invalid startDate',
        );
      }

      conditions.push(
        gte(energyReadings.timestamp, start),
      );
    }

    if (filters.endDate) {
      end = new Date(filters.endDate);

      if (Number.isNaN(end.getTime())) {
        throw new BadRequestException(
          'Invalid endDate',
        );
      }

      conditions.push(
        lte(energyReadings.timestamp, end),
      );
    }

    if (start && end && start > end) {
      throw new BadRequestException(
        'startDate must precede endDate',
      );
    }

    return and(...conditions);
  }

  private cleanDescription(
    description: string | null,
  ) {
    return description?.replace(
      `[${IMPORT_SOURCE}] `,
      '',
    ) ?? null;
  }

  async getSummary() {
    const { summary, metrics } =
      await this.getMetadata();

    return {
      model: summary.selected_model,
      dataSource: summary.data_source,
      syntheticData: summary.synthetic_data,
      analysisMode: 'historical_batch',
      generatedAt: summary.generated_at,

      analysisStart: summary.analysis_start,
      analysisEnd: summary.analysis_end,

      totalReadings: summary.total_readings,

      originalDatasetReadings:
        summary.original_dataset_readings,

      excludedWarmupReadings:
        summary.excluded_warmup_readings,

      totalDetectedAnomalies:
        summary.total_detected_anomalies,

      totalInjectedAnomalies:
        summary.total_injected_anomalies,

      affectedDevices:
        summary.affected_devices,

      detectionRatePct:
        summary.detection_rate_pct,

      threshold: summary.threshold,

      severity: {
        low:
          summary.severity_distribution.low ?? 0,
        medium:
          summary.severity_distribution.medium ?? 0,
        high:
          summary.severity_distribution.high ?? 0,
      },

      performance: {
        precision:
          summary.test_performance.precision,

        recall:
          summary.test_performance.recall,

        f1:
          summary.test_performance.f1,

        rocAuc:
          summary.test_performance.roc_auc,

        averagePrecision:
          summary.test_performance.average_precision,

        falsePositiveRate:
          summary.test_performance.false_positive_rate,

        validationF1:
          summary.validation_performance.f1,
      },

      improvements: {
        f1RelativeImprovementPct:
          metrics.improvements
            .f1_relative_improvement_pct,

        falseAlarmReductionPct:
          metrics.improvements
            .false_alarm_reduction_pct,
      },

      featureCount: metrics.feature_count,

      limitations: summary.limitations,
    };
  }

  async getAnomalies(
    filters: AnomalyFilters = {},
  ) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new BadRequestException(
        'Invalid pagination parameters',
      );
    }

    const offset = (page - 1) * limit;

    const where = this.buildFilters(filters);

    const [records, totals] =
      await Promise.all([
        this.db
          .select({
            id: anomalies.id,

            readingId:
              anomalies.readingId,

            deviceId:
              energyReadings.deviceId,

            buildingId: buildings.id,

            buildingName: buildings.name,

            buildingType:
              buildings.buildingType,

            timestamp:
              energyReadings.timestamp,

            anomalyType:
              anomalies.anomalyType,

            severity:
              anomalies.severity,

            anomalyScore:
              anomalies.anomalyScore,

            detectionMethod:
              anomalies.detectionMethod,

            description:
              anomalies.description,

            detectedAt:
              anomalies.detectedAt,

            voltageV:
              energyReadings.voltageV,

            currentA:
              energyReadings.currentA,

            powerFactor:
              energyReadings.powerFactor,

            activePowerKw:
              energyReadings.activePowerKw,

            demandKw:
              energyReadings.demandKw,

            temperatureC:
              energyReadings.temperatureC,

            gridAvailable:
              energyReadings.gridAvailable,

            injectedAnomaly:
              energyReadings.isAnomaly,
          })
          .from(anomalies)
          .innerJoin(
            energyReadings,
            eq(
              anomalies.readingId,
              energyReadings.id,
            ),
          )
          .innerJoin(
            devices,
            eq(
              energyReadings.deviceId,
              devices.id,
            ),
          )
          .innerJoin(
            buildings,
            eq(
              devices.buildingId,
              buildings.id,
            ),
          )
          .where(where)
          .orderBy(
            desc(energyReadings.timestamp),
            desc(anomalies.id),
          )
          .limit(limit)
          .offset(offset),

        this.db
          .select({
            total: count(),
          })
          .from(anomalies)
          .innerJoin(
            energyReadings,
            eq(
              anomalies.readingId,
              energyReadings.id,
            ),
          )
          .innerJoin(
            devices,
            eq(
              energyReadings.deviceId,
              devices.id,
            ),
          )
          .innerJoin(
            buildings,
            eq(
              devices.buildingId,
              buildings.id,
            ),
          )
          .where(where),
      ]);

    const total = Number(
      totals[0]?.total ?? 0,
    );

    return {
      dataSource: 'historical_simulation',
      syntheticData: true,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },

      filters,

      data: records.map((record) => ({
        ...record,
        description: this.cleanDescription(
          record.description,
        ),
      })),
    };
  }

  async getTrends() {
    const { summary } =
      await this.getMetadata();

    return {
      model: summary.selected_model,
      dataSource: summary.data_source,
      syntheticData: true,
      aggregation: 'daily',
      timezone: 'Africa/Lagos',

      analysisStart: summary.analysis_start,
      analysisEnd: summary.analysis_end,

      count: summary.daily_trends.length,

      data: summary.daily_trends.map(
        (day) => ({
          date: day.date,
          readings: day.readings,
          injectedAnomalies: day.injected,
          detectedAnomalies: day.detected,
          detectionRatePct:
            day.readings > 0
              ? Number(
                  (
                    day.detected /
                    day.readings *
                    100
                  ).toFixed(4),
                )
              : 0,
        }),
      ),
    };
  }

  async getDistribution() {
    const { summary } =
      await this.getMetadata();

    const total =
      summary.total_detected_anomalies;

    const convert = (
      distribution: Record<string, number>,
    ) =>
      Object.entries(distribution)
        .map(([name, value]) => ({
          name,
          count: value,
          percentage:
            total > 0
              ? Number(
                  (
                    value / total * 100
                  ).toFixed(2),
                )
              : 0,
        }))
        .sort(
          (a, b) => b.count - a.count,
        );

    return {
      model: summary.selected_model,
      totalDetections: total,

      severity: convert(
        summary.severity_distribution,
      ),

      anomalyTypes: convert(
        summary.anomaly_type_distribution,
      ),

      buildingTypes: convert(
        summary.building_type_distribution,
      ),

      datasetSplits: convert(
        summary.split_distribution,
      ),

      severityThresholds:
        summary.severity_thresholds,
    };
  }

  async getModels() {
    const { metrics } =
      await this.getMetadata();

    const rows = await this.db
      .select()
      .from(anomalyModelExperiments)
      .where(
        sql`
          ${anomalyModelExperiments.parameters}
          ->>'importSource' = ${IMPORT_SOURCE}
        `,
      )
      .orderBy(
        desc(
          anomalyModelExperiments.validationF1,
        ),
      );

    return {
      selectedModel: metrics.selected_model,
      selectionMetric: 'validation_f1',
      syntheticData: true,

      exploratoryFollowup:
        metrics.exploratory_followup,

      count: rows.length,

      models: rows.map((row) => ({
        modelName: row.modelName,
        experimentType: row.experimentType,
        selected: row.selected,

        precision: row.precision,
        recall: row.recall,
        f1: row.f1Score,
        rocAuc: row.rocAuc,

        averagePrecision:
          row.averagePrecision,

        falsePositiveRate:
          row.falsePositiveRate,

        validationF1: row.validationF1,
        threshold: row.threshold,

        trainingTimeSeconds:
          row.trainingTimeSeconds,

        confusionMatrix: {
          truePositive: row.truePositive,
          trueNegative: row.trueNegative,
          falsePositive: row.falsePositive,
          falseNegative: row.falseNegative,
        },
      })),
    };
  }

  async getEvaluation() {
    const { summary, metrics } =
      await this.getMetadata();

    const selected =
      metrics.models[metrics.selected_model];

    const cm = selected.test.confusion_matrix;

    return {
      selectedModel: metrics.selected_model,
      syntheticData: true,
      exploratoryFollowup: true,

      selectionMetric:
        metrics.selection_metric,

      featureCount: metrics.feature_count,
      features: metrics.features,

      dataset: {
        originalReadings:
          summary.original_dataset_readings,

        analysedReadings:
          summary.total_readings,

        excludedWarmupReadings:
          summary.excluded_warmup_readings,

        testReadings:
          cm.true_negative +
          cm.false_positive +
          cm.false_negative +
          cm.true_positive,

        testInjectedAnomalies:
          cm.true_positive +
          cm.false_negative,
      },

      selectedModelEvaluation: {
        validation: selected.validation,
        test: selected.test,
        threshold: selected.threshold,
        thresholdQuantile:
          selected.threshold_quantile,

        thresholdSearch:
          selected.threshold_search,
      },

      models: Object.entries(
        metrics.models,
      ).map(([name, result]) => ({
        modelName: name,
        selected:
          name === metrics.selected_model,

        validation: result.validation,
        test: result.test,

        threshold: result.threshold,

        thresholdQuantile:
          result.threshold_quantile,

        thresholdSearch:
          result.threshold_search,
      })),

      improvements: metrics.improvements,

      limitations: summary.limitations,
    };
  }

  async getDevices() {
    const rows = await this.db
      .select({
        deviceId: devices.id,
        buildingName: buildings.name,
        buildingType: buildings.buildingType,

        totalAnomalies: count(),

        highSeverity: sql<number>`
          COUNT(*) FILTER (
            WHERE ${anomalies.severity} = 'high'
          )::int
        `,

        mediumSeverity: sql<number>`
          COUNT(*) FILTER (
            WHERE ${anomalies.severity} = 'medium'
          )::int
        `,

        lowSeverity: sql<number>`
          COUNT(*) FILTER (
            WHERE ${anomalies.severity} = 'low'
          )::int
        `,

        averageAnomalyScore: sql<number>`
          AVG(${anomalies.anomalyScore})
          ::double precision
        `,

        latestAnomalyAt: sql<string>`
          MAX(${energyReadings.timestamp})
        `,
      })
      .from(anomalies)
      .innerJoin(
        energyReadings,
        eq(
          anomalies.readingId,
          energyReadings.id,
        ),
      )
      .innerJoin(
        devices,
        eq(
          energyReadings.deviceId,
          devices.id,
        ),
      )
      .innerJoin(
        buildings,
        eq(
          devices.buildingId,
          buildings.id,
        ),
      )
      .where(this.importCondition())
      .groupBy(
        devices.id,
        buildings.name,
        buildings.buildingType,
      )
      .orderBy(
        desc(count()),
        devices.id,
      );

    return {
      dataSource: 'historical_simulation',
      syntheticData: true,
      affectedDevices: rows.length,

      data: rows.map((row) => ({
        ...row,

        averageAnomalyScore: Number(
          Number(
            row.averageAnomalyScore ?? 0,
          ).toFixed(6),
        ),
      })),
    };
  }

  async getAnomalyById(id: number) {
    const rows = await this.db
      .select({
        id: anomalies.id,
        readingId: anomalies.readingId,

        deviceId: devices.id,
        buildingId: buildings.id,
        buildingName: buildings.name,
        buildingType: buildings.buildingType,

        timestamp: energyReadings.timestamp,

        anomalyType: anomalies.anomalyType,
        severity: anomalies.severity,
        anomalyScore: anomalies.anomalyScore,
        detectionMethod:
          anomalies.detectionMethod,

        description: anomalies.description,
        detectedAt: anomalies.detectedAt,

        injectedAnomaly:
          energyReadings.isAnomaly,

        reading: {
          voltageV: energyReadings.voltageV,
          currentA: energyReadings.currentA,

          powerFactor:
            energyReadings.powerFactor,

          activePowerKw:
            energyReadings.activePowerKw,

          demandKw: energyReadings.demandKw,
          demandKwh: energyReadings.demandKwh,

          consumptionKwh:
            energyReadings.consumptionKwh,

          solarGenerationKwh:
            energyReadings.solarGenerationKwh,

          solarUsedKwh:
            energyReadings.solarUsedKwh,

          gridEnergyKwh:
            energyReadings.gridEnergyKwh,

          generatorEnergyKwh:
            energyReadings.generatorEnergyKwh,

          unmetDemandKwh:
            energyReadings.unmetDemandKwh,

          temperatureC:
            energyReadings.temperatureC,

          gridAvailable:
            energyReadings.gridAvailable,
        },
      })
      .from(anomalies)
      .innerJoin(
        energyReadings,
        eq(
          anomalies.readingId,
          energyReadings.id,
        ),
      )
      .innerJoin(
        devices,
        eq(
          energyReadings.deviceId,
          devices.id,
        ),
      )
      .innerJoin(
        buildings,
        eq(
          devices.buildingId,
          buildings.id,
        ),
      )
      .where(
        and(
          eq(anomalies.id, id),
          this.importCondition(),
        ),
      )
      .limit(1);

    const record = rows[0];

    if (!record) {
      throw new NotFoundException(
        `Anomaly ${id} not found`,
      );
    }

    const { summary } =
      await this.getMetadata();

    return {
      ...record,

      description: this.cleanDescription(
        record.description,
      ),

      syntheticData: true,

      severityThresholds:
        summary.severity_thresholds,

      interpretation:
        'Statistical deviation detected in ' +
        'simulated smart meter readings. ' +
        'Not a verified electrical fault.',
    };
  }
}
