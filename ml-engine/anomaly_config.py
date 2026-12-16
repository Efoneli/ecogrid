
from config import (
    HISTORICAL_DATASET,
    PROCESSED_DIR,
    MODELS_DIR,
    METRICS_DIR,
    PREDICTIONS_DIR,
    FIGURES_DIR,
    RANDOM_SEED,
    TIMEZONE,
)

ANOMALY_DATASET = (
    PROCESSED_DIR / "anomaly_features.csv"
)

ANOMALY_MODEL_PATH = (
    MODELS_DIR / "isolation_forest.joblib"
)

ANOMALY_METRICS_PATH = (
    METRICS_DIR / "anomaly_metrics.json"
)

ANOMALY_SUMMARY_PATH = (
    METRICS_DIR / "anomaly_summary.json"
)

ANOMALY_DATA_SUMMARY_PATH = (
    METRICS_DIR / "anomaly_data_summary.json"
)

ANOMALY_PREDICTIONS_PATH = (
    PREDICTIONS_DIR / "anomaly_predictions.csv"
)

DETECTED_ANOMALIES_PATH = (
    PREDICTIONS_DIR / "detected_anomalies.csv"
)

TRAIN_RATIO = 0.70
VALIDATION_RATIO = 0.15

TARGET_COLUMN = "is_anomaly"

RAW_FEATURES = [
    "voltage_v",
    "current_a",
    "power_factor",
    "active_power_kw",
    "demand_kw",
    "temperature_c",
]

FEATURE_COLUMNS = [
    "voltage_deviation",
    "power_factor_deviation",
    "current_device_zscore",
    "power_device_zscore",
    "demand_device_zscore",
    "temperature_device_zscore",
    "demand_change_zscore",
    "power_change_zscore",
    "hour_sin",
    "hour_cos",
    "is_weekend",
]

ZSCORE_FEATURES = [
    "voltage_deviation",
    "power_factor_deviation",
    "current_device_zscore",
    "power_device_zscore",
    "demand_device_zscore",
    "temperature_device_zscore",
    "demand_change_zscore",
    "power_change_zscore",
]

ISOLATION_FOREST_PARAMS = {
    "n_estimators": 200,
    "max_samples": 2048,
    "contamination": "auto",
    "random_state": RANDOM_SEED,
    "n_jobs": -1,
}

THRESHOLD_QUANTILES = [
    0.95,
    0.97,
    0.98,
    0.99,
    0.992,
    0.994,
    0.995,
    0.996,
    0.997,
    0.998,
    0.999,
]

EPSILON = 1e-6
