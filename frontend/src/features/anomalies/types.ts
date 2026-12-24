
export type AnomalySeverity =
  | "low"
  | "medium"
  | "high";

export type BuildingType =
  | "household"
  | "school"
  | "business";

export interface AnomalySummary {
  model: string;
  dataSource: string;
  syntheticData: boolean;
  analysisMode: string;
  generatedAt: string;

  analysisStart: string;
  analysisEnd: string;

  totalReadings: number;
  originalDatasetReadings: number;
  excludedWarmupReadings: number;

  totalDetectedAnomalies: number;
  totalInjectedAnomalies: number;
  affectedDevices: number;
  detectionRatePct: number;
  threshold: number;

  severity: {
    low: number;
    medium: number;
    high: number;
  };

  performance: {
    precision: number;
    recall: number;
    f1: number;
    rocAuc: number | null;
    averagePrecision: number | null;
    falsePositiveRate: number;
    validationF1: number;
  };

  improvements: {
    f1RelativeImprovementPct: number;
    falseAlarmReductionPct: number;
  };

  featureCount: number;
  limitations: string[];
}

export interface AnomalyFilters {
  page?: number;
  limit?: number;
  deviceId?: string;
  buildingType?: BuildingType;
  severity?: AnomalySeverity;
  anomalyType?: string;
  startDate?: string;
  endDate?: string;
}

export interface AnomalyRecord {
  id: number;
  readingId: number;

  deviceId: string;
  buildingId: string;
  buildingName: string;
  buildingType: BuildingType;

  timestamp: string;

  anomalyType: string;
  severity: AnomalySeverity;
  anomalyScore: number | null;

  detectionMethod: string;
  description: string | null;
  detectedAt: string;

  voltageV: number;
  currentA: number;
  powerFactor: number;
  activePowerKw: number;
  demandKw: number;
  temperatureC: number;

  gridAvailable: boolean;
  injectedAnomaly: boolean;
}

export interface AnomalyRecordsResponse {
  dataSource: string;
  syntheticData: boolean;

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };

  filters: AnomalyFilters;
  data: AnomalyRecord[];
}

export interface AnomalyTrend {
  date: string;
  readings: number;
  injectedAnomalies: number;
  detectedAnomalies: number;
  detectionRatePct: number;
}

export interface AnomalyTrendsResponse {
  model: string;
  dataSource: string;
  syntheticData: boolean;
  aggregation: string;
  timezone: string;
  analysisStart: string;
  analysisEnd: string;
  count: number;
  data: AnomalyTrend[];
}

export interface DistributionItem {
  name: string;
  count: number;
  percentage: number;
}

export interface SeverityThresholds {
  low: number;
  medium: number;
  high: number;
}

export interface AnomalyDistributionResponse {
  model: string;
  totalDetections: number;
  severity: DistributionItem[];
  anomalyTypes: DistributionItem[];
  buildingTypes: DistributionItem[];
  datasetSplits: DistributionItem[];
  severityThresholds: SeverityThresholds;
}

export interface ConfusionMatrix {
  truePositive: number;
  trueNegative: number;
  falsePositive: number;
  falseNegative: number;
}

export interface AnomalyModel {
  modelName: string;
  experimentType: string;
  selected: boolean;

  precision: number;
  recall: number;
  f1: number;
  rocAuc: number | null;
  averagePrecision: number | null;
  falsePositiveRate: number;
  validationF1: number;
  threshold: number;
  trainingTimeSeconds: number | null;

  confusionMatrix: ConfusionMatrix;
}

export interface AnomalyModelsResponse {
  selectedModel: string;
  selectionMetric: string;
  syntheticData: boolean;
  exploratoryFollowup: boolean;
  count: number;
  models: AnomalyModel[];
}

export interface ClassificationMetrics {
  precision: number;
  recall: number;
  f1: number;
  false_positive_rate: number;
  average_precision: number | null;
  roc_auc: number | null;

  confusion_matrix: {
    true_negative: number;
    false_positive: number;
    false_negative: number;
    true_positive: number;
  };

  detected_anomalies: number;
}

export interface ThresholdSearchItem {
  quantile: number;
  threshold: number;
  validation_f1: number;
}

export interface AnomalyEvaluationResponse {
  selectedModel: string;
  syntheticData: boolean;
  exploratoryFollowup: boolean;
  selectionMetric: string;

  featureCount: number;
  features: string[];

  dataset: {
    originalReadings: number;
    analysedReadings: number;
    excludedWarmupReadings: number;
    testReadings: number;
    testInjectedAnomalies: number;
  };

  selectedModelEvaluation: {
    validation: ClassificationMetrics;
    test: ClassificationMetrics;
    threshold: number;
    thresholdQuantile: number;
    thresholdSearch: ThresholdSearchItem[];
  };

  models: {
    modelName: string;
    selected: boolean;
    validation: ClassificationMetrics;
    test: ClassificationMetrics;
    threshold: number;
    thresholdQuantile: number;
    thresholdSearch: ThresholdSearchItem[];
  }[];

  improvements: {
    f1_relative_improvement_pct: number;
    false_alarm_reduction_pct: number;
  };

  limitations: string[];
}

export interface AnomalyDevice {
  deviceId: string;
  buildingName: string;
  buildingType: BuildingType;

  totalAnomalies: number;
  highSeverity: number;
  mediumSeverity: number;
  lowSeverity: number;

  averageAnomalyScore: number;
  latestAnomalyAt: string;
}

export interface AnomalyDevicesResponse {
  dataSource: string;
  syntheticData: boolean;
  affectedDevices: number;
  data: AnomalyDevice[];
}

export interface AnomalyDetail {
  id: number;
  readingId: number;
  deviceId: string;
  buildingId: string;
  buildingName: string;
  buildingType: BuildingType;

  timestamp: string;
  anomalyType: string;
  severity: AnomalySeverity;
  anomalyScore: number | null;
  detectionMethod: string;
  description: string | null;
  detectedAt: string;
  injectedAnomaly: boolean;

  reading: {
    voltageV: number;
    currentA: number;
    powerFactor: number;
    activePowerKw: number;
    demandKw: number;
    demandKwh: number;
    consumptionKwh: number;
    solarGenerationKwh: number;
    solarUsedKwh: number;
    gridEnergyKwh: number;
    generatorEnergyKwh: number;
    unmetDemandKwh: number;
    temperatureC: number;
    gridAvailable: boolean;
  };

  syntheticData: boolean;
  severityThresholds: SeverityThresholds;
  interpretation: string;
}
