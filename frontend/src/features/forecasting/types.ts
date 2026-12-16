
export interface ModelMetrics {
  mae: number;
  rmse: number;
  mape: number;
  r2: number;
}

export interface ForecastSummary {
  model: string;
  dataSource: string;
  syntheticData: boolean;
  generatedAt: string;
  forecastStrategy: string;
  forecastHorizonHours: number;
  samplingIntervalMinutes: number;
  predictionCount: number;
  historicalDataEnd: string;
  forecastStart: string;
  forecastEnd: string;

  metrics: {
    totalPredictedDemandKwh: number;
    averagePredictedDemandKw: number;
    peakPredictedDemandKw: number;
    peakDemandTimestamp: string;
    minimumPredictedDemandKw: number;
    minimumDemandTimestamp: string;
    mae: number;
    rmse: number;
    mape: number;
    r2: number;
    weeklyBaselineImprovementPct: number;
    dailyBaselineImprovementPct: number;
    weeklyDemandAutocorrelation: number;
  };

  evaluation: {
    testWindows: number;
    evaluatedPredictions: number;
  };
}

export interface HistoricalDemandPoint {
  timestamp: string;
  demandKw: number;
}

export interface ForecastDemandPoint {
  timestamp: string;
  predictedDemandKw: number;
  predictedDemandKwh: number;
  actualDemandKwh: number | null;
}

export interface ForecastPredictions {
  model: string;
  dataSource: string;
  syntheticData: boolean;
  forecastStart: string;
  forecastEnd: string;
  historical: HistoricalDemandPoint[];
  forecast: ForecastDemandPoint[];
  totalHistoricalPoints: number;
  totalForecastPoints: number;
}

export interface ModelExperiment {
  modelName: string;
  experimentType: string;
  selected: boolean;
  mae: number;
  rmse: number;
  mape: number;
  r2: number | null;
  metricUnit: string;
  trainingTimeSeconds: number | null;
  trainingSamples: number | null;
  testingSamples: number | null;
}

export interface ForecastModels {
  selectedModel: string;
  syntheticData: boolean;
  oneStepAhead: ModelExperiment[];
  dayAhead: ModelExperiment[];
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
  importancePct: number;
}

export interface ForecastFeatures {
  model: string;
  totalFeatures: number;
  dominantFeature: FeatureImportanceItem;
  weeklyDemandAutocorrelation: number;
  features: FeatureImportanceItem[];
  featureSummary: Record<string, unknown>;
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

export interface ForecastEvaluation {
  model: string;
  syntheticData: boolean;
  forecastHorizonHours: number;
  testWindows: number;
  evaluatedPredictions: number;
  horizonMetrics: Record<string, ModelMetrics>;
  selectedWindow: number;
  backtest: BacktestPoint[];
}

export interface ForecastValidation {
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
