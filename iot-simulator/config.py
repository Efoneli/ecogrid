from pathlib import Path

# Project paths
ROOT_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = ROOT_DIR / "datasets" / "generated"

DATASET_DIR.mkdir(parents=True, exist_ok=True)

# Simulation configuration
RANDOM_SEED = 42
SIMULATION_DAYS = 90
SAMPLING_INTERVAL_MINUTES = 15
TIMEZONE = "Africa/Lagos"

START_DATE = "2026-09-01"

COMMUNITY_NAME = "EcoGrid Abuja Demo Community"

# Virtual building distribution
BUILDING_CONFIG = {
    "household": {
        "count": 15,
        "base_load_kw": 0.35,
        "peak_load_kw": 3.5,
        "solar_capacity_kw": 2.0,
    },
    "school": {
        "count": 4,
        "base_load_kw": 0.5,
        "peak_load_kw": 8.0,
        "solar_capacity_kw": 5.0,
    },
    "business": {
        "count": 5,
        "base_load_kw": 0.45,
        "peak_load_kw": 6.0,
        "solar_capacity_kw": 3.5,
    },
}

# Synthetic anomaly configuration
ANOMALY_PROBABILITY = 0.005
ANOMALY_MULTIPLIER_MIN = 1.5
ANOMALY_MULTIPLIER_MAX = 2.5

# Electrical assumptions
NOMINAL_VOLTAGE = 230
POWER_FACTOR_MIN = 0.85
POWER_FACTOR_MAX = 0.99

# Illustrative MQTT configuration
MQTT_HOST = "127.0.0.1"
MQTT_PORT = 1884
MQTT_TOPIC_PREFIX = "ecogrid/meters"
