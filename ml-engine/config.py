from pathlib import Path

# ==================================================
# Project paths
# ==================================================

ML_ROOT = Path(__file__).resolve().parent
PROJECT_ROOT = ML_ROOT.parent

DATASET_DIR = PROJECT_ROOT / "datasets" / "generated"

HISTORICAL_DATASET = DATASET_DIR / "energy_readings.csv"
DEVICES_DATASET = DATASET_DIR / "devices.csv"

PROCESSED_DIR = ML_ROOT / "data" / "processed"

MODELS_DIR = ML_ROOT / "models"

OUTPUT_DIR = ML_ROOT / "outputs"

FIGURES_DIR = OUTPUT_DIR / "figures"
METRICS_DIR = OUTPUT_DIR / "metrics"
PREDICTIONS_DIR = OUTPUT_DIR / "predictions"

RESEARCH_DIR = PROJECT_ROOT / "research"

# Create required directories

for directory in [
    PROCESSED_DIR,
    MODELS_DIR,
    FIGURES_DIR,
    METRICS_DIR,
    PREDICTIONS_DIR,
    RESEARCH_DIR,
]:
    directory.mkdir(parents=True, exist_ok=True)

# ==================================================
# Research configuration
# ==================================================

RANDOM_SEED = 42

TIMEZONE = "Africa/Lagos"

EXPECTED_DEVICES = 24
EXPECTED_DAYS = 90

SAMPLING_INTERVAL_MINUTES = 15

READINGS_PER_DAY = 96

EXPECTED_TIMESTEPS = (
    EXPECTED_DAYS * READINGS_PER_DAY
)

EXPECTED_TOTAL_READINGS = (
    EXPECTED_TIMESTEPS * EXPECTED_DEVICES
)

# ==================================================
# Forecast configuration
# ==================================================

TARGET_COLUMN = "demand_kw"

FORECAST_HORIZON = 96

TRAIN_RATIO = 0.70
VALIDATION_RATIO = 0.15
TEST_RATIO = 0.15

LAG_INTERVALS = [
    1,
    4,
    12,
    24,
    48,
    96,
    192,
    672,
]

ROLLING_WINDOWS = [
    4,
    12,
    24,
    96,
]

# ==================================================
# Processed datasets
# ==================================================

COMMUNITY_DATASET = (
    PROCESSED_DIR / "community_energy.csv"
)

BUILDING_TYPE_DATASET = (
    PROCESSED_DIR / "building_type_energy.csv"
)

FEATURE_DATASET = (
    PROCESSED_DIR / "forecast_features.csv"
)

# ==================================================
# Visualization configuration
# ==================================================

COLORS = {
    "primary": "#059669",
    "secondary": "#10372c",
    "grid": "#2563eb",
    "solar": "#10b981",
    "generator": "#f59e0b",
    "demand": "#7c3aed",
    "unmet": "#ef4444",
    "household": "#2563eb",
    "school": "#f59e0b",
    "business": "#9333ea",
}

FIGURE_DPI = 200