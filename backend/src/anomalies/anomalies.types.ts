
export type AnomalySeverity =
  | 'low'
  | 'medium'
  | 'high';

export type AnomalyBuildingType =
  | 'household'
  | 'school'
  | 'business';

export interface AnomalyFilters {
  page?: number;
  limit?: number;
  deviceId?: string;
  buildingType?: AnomalyBuildingType;
  severity?: AnomalySeverity;
  anomalyType?: string;
  startDate?: string;
  endDate?: string;
}

export interface ConfusionMatrix {
  true_negative: number;
  false_positive: number;
  false_negative: number;
  true_positive: number;
}

export interface ClassificationMetrics {
  precision: number;
  recall: number;
  f1: number;
  false_positive_rate: number;
  average_precision: number | null;
  roc_auc: number | null;
  confusion_matrix: ConfusionMatrix;
  detected_anomalies: number;
}

export interface DailyAnomalyTrend {
  date: string;
  readings: number;
  injected: number;
  detected: number;
}

export interface AnomalySummary {
  data_source: string;
  synthetic_data: boolean;
  generated_at: string;
  selected_model: string;
  original_dataset_readings: number;
  total_readings: number;
  excluded_warmup_readings: number;
  analysis_start: string;
  analysis_end: string;
  total_injected_anomalies: number;
  total_detected_anomalies: number;
  detection_rate_pct: number;
  affected_devices: number;
  threshold: number;

  severity_thresholds: {
    low: number;
    medium: number;
    high: number;
  };

  severity_distribution: Record<string, number>;
  anomaly_type_distribution: Record<string, number>;
  building_type_distribution: Record<string, number>;
  split_distribution: Record<string, number>;

  daily_trends: DailyAnomalyTrend[];

  test_performance: ClassificationMetrics;
  validation_performance: ClassificationMetrics;

  limitations: string[];
}

export interface AnomalyModelResult {
  threshold: number;
  threshold_quantile: number;
  validation: ClassificationMetrics;
  test: ClassificationMetrics;
  training_time_seconds: number;

  threshold_search: {
    quantile: number;
    threshold: number;
    validation_f1: number;
  }[];
}

export interface FinalAnomalyMetrics {
  experiment: string;
  synthetic_data: boolean;
  exploratory_followup: boolean;
  selection_metric: string;
  selected_model: string;
  feature_count: number;
  features: string[];

  models: Record<string, AnomalyModelResult>;

  improvements: {
    f1_relative_improvement_pct: number;
    false_alarm_reduction_pct: number;
  };
}

export interface AnomalyExperimentParameters {
  importSource: string;
  syntheticData: boolean;
  exploratoryFollowup: boolean;
  thresholdQuantile: number;

  validation: ClassificationMetrics;
  test: ClassificationMetrics;

  summary?: AnomalySummary;
  finalMetrics?: FinalAnomalyMetrics;
}
