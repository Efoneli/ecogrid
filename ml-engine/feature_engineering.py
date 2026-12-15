
import json
from pathlib import Path

import numpy as np
import pandas as pd


ROOT_DIR = Path(__file__).resolve().parent.parent
ML_DIR = Path(__file__).resolve().parent

RAW_DATA_PATH = (
    ROOT_DIR / "datasets" / "generated" / "energy_readings.csv"
)

DATA_DIR = ML_DIR / "data"
METRICS_DIR = ML_DIR / "outputs" / "metrics"

DATA_DIR.mkdir(parents=True, exist_ok=True)
METRICS_DIR.mkdir(parents=True, exist_ok=True)

TIMEZONE = "Africa/Lagos"
TARGET = "demand_kw"

LAGS = [1, 4, 96, 192, 672]

FEATURE_COLUMNS = [
    "hour",
    "day_of_week",
    "is_weekend",
    "hour_sin",
    "hour_cos",
    "day_sin",
    "day_cos",
    "lag_1",
    "lag_4",
    "lag_96",
    "lag_192",
    "lag_672",
    "rolling_mean_4",
    "rolling_mean_96",
    "rolling_std_96",
]


def load_community_data():
    print("Loading historical energy dataset...")

    df = pd.read_csv(
        RAW_DATA_PATH,
        usecols=["timestamp", "device_id", "demand_kw"],
    )

    df["timestamp"] = pd.to_datetime(
        df["timestamp"],
        utc=True,
    ).dt.tz_convert(TIMEZONE)

    if df.duplicated(["timestamp", "device_id"]).any():
        raise ValueError("Duplicate meter readings detected")

    if df["demand_kw"].isna().any():
        raise ValueError("Missing demand values detected")

    community = (
        df.groupby("timestamp")
        .agg(
            demand_kw=("demand_kw", "sum"),
            device_count=("device_id", "nunique"),
        )
        .sort_index()
    )

    if not community["device_count"].eq(24).all():
        raise ValueError("Incomplete community observations")

    expected_index = pd.date_range(
        start=community.index.min(),
        end=community.index.max(),
        freq="15min",
    )

    if not community.index.equals(expected_index):
        raise ValueError("Missing or irregular time intervals")

    community = community[["demand_kw"]]

    print(f"Raw meter readings: {len(df):,}")
    print(f"Community observations: {len(community):,}")

    return community


def create_features(df):
    data = df.copy()

    # Temporal features
    data["hour"] = (
        data.index.hour + data.index.minute / 60
    )

    data["day_of_week"] = data.index.dayofweek

    data["is_weekend"] = (
        data["day_of_week"] >= 5
    ).astype(int)

    # Cyclical encoding
    data["hour_sin"] = np.sin(
        2 * np.pi * data["hour"] / 24
    )

    data["hour_cos"] = np.cos(
        2 * np.pi * data["hour"] / 24
    )

    data["day_sin"] = np.sin(
        2 * np.pi * data["day_of_week"] / 7
    )

    data["day_cos"] = np.cos(
        2 * np.pi * data["day_of_week"] / 7
    )

    # Historical lag features
    for lag in LAGS:
        data[f"lag_{lag}"] = data[TARGET].shift(lag)

    # Shift before rolling to prevent target leakage
    previous_demand = data[TARGET].shift(1)

    data["rolling_mean_4"] = (
        previous_demand.rolling(4).mean()
    )

    data["rolling_mean_96"] = (
        previous_demand.rolling(96).mean()
    )

    data["rolling_std_96"] = (
        previous_demand.rolling(96).std()
    )

    data = data.dropna()

    return data


def main():
    print("=" * 60)
    print("ECOGRID FEATURE ENGINEERING")
    print("=" * 60)

    community = load_community_data()

    features = create_features(community)

    output_path = DATA_DIR / "forecasting_features.csv"

    features.to_csv(output_path)

    summary = {
        "target": TARGET,
        "target_unit": "kW",
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "original_observations": len(community),
        "usable_observations": len(features),
        "removed_observations": len(community) - len(features),
        "feature_count": len(FEATURE_COLUMNS),
        "features": FEATURE_COLUMNS,
        "sampling_interval_minutes": 15,
        "start_timestamp": features.index.min().isoformat(),
        "end_timestamp": features.index.max().isoformat(),
    }

    with open(
        METRICS_DIR / "feature_summary.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(summary, file, indent=2)

    print("\nFEATURE ENGINEERING SUMMARY")
    print(json.dumps(summary, indent=2))

    print(f"\nDataset saved: {output_path}")
    print("Feature engineering completed successfully")


if __name__ == "__main__":
    main()
