
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  and,
  asc,
  desc,
  eq,
  gte,
  lte,
  sql,
} from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';

import {
  energyForecasts,
  modelExperiments,
} from '../database/schema.js';

export interface ForecastSummary {
  model: string;
  data_source: string;
  synthetic_data: boolean;
  generated_at: string;
  forecast_strategy: string;
  forecast_horizon_hours: number;
  sampling_interval_minutes: number;
  prediction_count: number;
  historical_data_end: string;
  forecast_start: string;
  forecast_end: string;
  total_predicted_demand_kwh: number;
  average_predicted_demand_kw: number;
  peak_predicted_demand_kw: number;
  peak_demand_timestamp: string;
  minimum_predicted_demand_kw: number;
  minimum_demand_timestamp: string;
}

export interface ModelMetrics {
  mae: number;
  rmse: number;
  mape: number;
  r2: number;
}

export interface HistoricalPoint {
  timestamp: string;
  demand_kw: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface BacktestPoint {
  window: number;
  timestamp: string;
  horizonStep: number;
  actualKw: number;
  modelKw: number;
  persistenceKw: number;
  dailyNaiveKw: number;
  weeklyNaiveKw: number;
}

export interface ValidationReport {
  experiment: string;
  synthetic_data: boolean;
  forecast_horizon_hours: number;
  evaluated_predictions: number;
  test_windows: number;
  weekly_demand_autocorrelation: number;
  models: Record<string, ModelMetrics>;
  random_forest_rmse_improvement_over_weekly_naive_pct: number;
  lowest_test_rmse_model: string;
}

export interface DayAheadReport {
  model: string;
  forecast_horizon_hours: number;
  test_windows: number;
  evaluated_predictions: number;
  models: Record<string, ModelMetrics>;
  horizon_metrics: Record<string, ModelMetrics>;
  rmse_improvement_over_seasonal_naive_pct: number;
}

export interface ForecastMetadata {
  importSource: string;
  experimentType: string;
  selected: boolean;
  forecastSummary: ForecastSummary;
  historical: HistoricalPoint[];
  featureImportance: FeatureImportance[];
  featureSummary: Record<string, unknown>;
  forecastingMetrics: Record<string, unknown>;
  dayAheadMetrics: DayAheadReport;
  validation: ValidationReport;
  backtest: BacktestPoint[];
}

@Injectable()
export class ForecastingService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  private get db() {
    return this.databaseService.db;
  }

  private async getMetadata(): Promise<ForecastMetadata> {
    const [experiment] = await this.db
      .select()
      .from(modelExperiments)
      .where(
        and(
          sql`${modelExperiments.parameters}->>'importSource'
            = 'ecogrid_forecasting_v1'`,
          sql`${modelExperiments.parameters}->>'experimentType'
            = 'day_ahead'`,
          sql`${modelExperiments.parameters}->>'selected'
            = 'true'`,
        ),
      )
      .orderBy(desc(modelExperiments.createdAt))
      .limit(1);

    if (!experiment?.parameters) {
      throw new NotFoundException(
        'Forecasting data has not been imported',
      );
    }

    return experiment.parameters as ForecastMetadata;
  }

  async getSummary() {
    const metadata = await this.getMetadata();

    const summary = metadata.forecastSummary;
    const validation = metadata.validation;

    const modelMetrics =
      validation.models[summary.model];

    return {
      model: summary.model,
      dataSource: summary.data_source,
      syntheticData: summary.synthetic_data,

      generatedAt: summary.generated_at,

      forecastStrategy: summary.forecast_strategy,

      forecastHorizonHours:
        summary.forecast_horizon_hours,

      samplingIntervalMinutes:
        summary.sampling_interval_minutes,

      predictionCount: summary.prediction_count,

      historicalDataEnd:
        summary.historical_data_end,

      forecastStart: summary.forecast_start,
      forecastEnd: summary.forecast_end,

      metrics: {
        totalPredictedDemandKwh:
          summary.total_predicted_demand_kwh,

        averagePredictedDemandKw:
          summary.average_predicted_demand_kw,

        peakPredictedDemandKw:
          summary.peak_predicted_demand_kw,

        peakDemandTimestamp:
          summary.peak_demand_timestamp,

        minimumPredictedDemandKw:
          summary.minimum_predicted_demand_kw,

        minimumDemandTimestamp:
          summary.minimum_demand_timestamp,

        mae: modelMetrics.mae,
        rmse: modelMetrics.rmse,
        mape: modelMetrics.mape,
        r2: modelMetrics.r2,

        weeklyBaselineImprovementPct:
          validation
            .random_forest_rmse_improvement_over_weekly_naive_pct,

        dailyBaselineImprovementPct:
          metadata.dayAheadMetrics
            .rmse_improvement_over_seasonal_naive_pct,

        weeklyDemandAutocorrelation:
          validation.weekly_demand_autocorrelation,
      },

      evaluation: {
        testWindows: validation.test_windows,

        evaluatedPredictions:
          validation.evaluated_predictions,
      },
    };
  }

  async getPredictions() {
    const metadata = await this.getMetadata();
    const summary = metadata.forecastSummary;

    const rows = await this.db
      .select()
      .from(energyForecasts)
      .where(
        and(
          eq(
            energyForecasts.modelName,
            summary.model,
          ),
          gte(
            energyForecasts.forecastTimestamp,
            new Date(summary.forecast_start),
          ),
          lte(
            energyForecasts.forecastTimestamp,
            new Date(summary.forecast_end),
          ),
        ),
      )
      .orderBy(
        asc(energyForecasts.forecastTimestamp),
      );

    const intervalHours =
      summary.sampling_interval_minutes / 60;

    return {
      model: summary.model,
      dataSource: summary.data_source,
      syntheticData: true,

      forecastStart: summary.forecast_start,
      forecastEnd: summary.forecast_end,

      historical: metadata.historical.map((row) => ({
        timestamp: row.timestamp,
        demandKw: row.demand_kw,
      })),

      forecast: rows.map((row) => ({
        timestamp:
          row.forecastTimestamp.toISOString(),

        predictedDemandKwh:
          row.predictedDemandKwh,

        predictedDemandKw: Number(
          (
            row.predictedDemandKwh / intervalHours
          ).toFixed(4),
        ),

        actualDemandKwh: row.actualDemandKwh,
      })),

      totalHistoricalPoints:
        metadata.historical.length,

      totalForecastPoints: rows.length,
    };
  }

  async getModels() {
    const metadata = await this.getMetadata();

    const rows = await this.db
      .select()
      .from(modelExperiments)
      .where(
        sql`${modelExperiments.parameters}->>'importSource'
          = 'ecogrid_forecasting_v1'`,
      )
      .orderBy(asc(modelExperiments.rmse));

    const experiments = rows.map((row) => {
      const parameters = row.parameters as {
        experimentType: string;
        mape: number;
        selected: boolean;
        metricUnit: string;
      };

      return {
        modelName: row.modelName,
        experimentType: parameters.experimentType,

        selected: parameters.selected,

        mae: row.mae,
        rmse: row.rmse,
        mape: parameters.mape,
        r2: row.r2,

        metricUnit: parameters.metricUnit,

        trainingTimeSeconds:
          row.trainingTimeSeconds,

        trainingSamples: row.trainingSamples,
        testingSamples: row.testingSamples,
      };
    });

    return {
      selectedModel: metadata.forecastSummary.model,
      syntheticData: true,

      oneStepAhead: experiments.filter(
        (row) =>
          row.experimentType === 'one_step_ahead',
      ),

      dayAhead: experiments.filter(
        (row) =>
          row.experimentType === 'day_ahead',
      ),
    };
  }

  async getFeatures() {
    const metadata = await this.getMetadata();

    const features = metadata.featureImportance
      .map((feature) => ({
        feature: feature.feature,
        importance: feature.importance,

        importancePct: Number(
          (feature.importance * 100).toFixed(6),
        ),
      }))
      .sort(
        (a, b) => b.importance - a.importance,
      );

    return {
      model: metadata.forecastSummary.model,
      totalFeatures: features.length,

      dominantFeature: features[0],

      weeklyDemandAutocorrelation:
        metadata.validation
          .weekly_demand_autocorrelation,

      features,

      featureSummary: metadata.featureSummary,
    };
  }

  async getEvaluation(window = 1) {
    const metadata = await this.getMetadata();

    const report = metadata.dayAheadMetrics;

    return {
      model: report.model,
      syntheticData: true,

      forecastHorizonHours:
        report.forecast_horizon_hours,

      testWindows: report.test_windows,

      evaluatedPredictions:
        report.evaluated_predictions,

      horizonMetrics: report.horizon_metrics,

      selectedWindow: window,

      backtest: metadata.backtest.filter(
        (row) => row.window === window,
      ),
    };
  }

  async getValidation() {
    const metadata = await this.getMetadata();

    return metadata.validation;
  }
}