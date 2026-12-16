
import json

import numpy as np
import pandas as pd

from anomaly_config import (
    HISTORICAL_DATASET,
    ANOMALY_DATASET,
    ANOMALY_DATA_SUMMARY_PATH,
    RAW_FEATURES,
    FEATURE_COLUMNS,
    TARGET_COLUMN,
    TRAIN_RATIO,
    VALIDATION_RATIO,
    TIMEZONE,
    EPSILON,
)


def load_dataset():
    print("Loading historical smart meter data...")

    df = pd.read_csv(HISTORICAL_DATASET)

    df["timestamp"] = (
        pd.to_datetime(
            df["timestamp"],
            utc=True,
        )
        .dt.tz_convert(TIMEZONE)
    )

    df[TARGET_COLUMN] = (
        df[TARGET_COLUMN]
        .astype(str)
        .str.lower()
        .map({
            "true": 1,
            "false": 0,
            "1": 1,
            "0": 0,
            "1.0": 1,
            "0.0": 0,
        })
    )

    if df[TARGET_COLUMN].isna().any():
        raise ValueError("Invalid anomaly labels")

    df[TARGET_COLUMN] = (
        df[TARGET_COLUMN].astype(int)
    )

    required = [
        "timestamp",
        "device_id",
        "building_id",
        "building_type",
        TARGET_COLUMN,
        *RAW_FEATURES,
    ]

    missing = [
        column for column in required
        if column not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing columns: {missing}"
        )

    if df.duplicated(
        ["device_id", "timestamp"]
    ).any():
        raise ValueError(
            "Duplicate device timestamps found"
        )

    if not np.isfinite(
        df[RAW_FEATURES].to_numpy()
    ).all():
        raise ValueError(
            "Non-finite electrical readings found"
        )

    return df.sort_values(
        ["device_id", "timestamp"]
    ).reset_index(drop=True)


def assign_splits(df):
    timestamps = pd.Index(
        df["timestamp"].unique()
    ).sort_values()

    total = len(timestamps)

    train_end = int(total * TRAIN_RATIO)

    validation_end = int(
        total * (
            TRAIN_RATIO + VALIDATION_RATIO
        )
    )

    train_cutoff = timestamps[train_end]

    validation_cutoff = (
        timestamps[validation_end]
    )

    df["split"] = np.select(
        [
            df["timestamp"] < train_cutoff,
            df["timestamp"] < validation_cutoff,
        ],
        [
            "train",
            "validation",
        ],
        default="test",
    )

    return df


def device_normalise(
    df,
    source_column,
    output_column,
):
    # Fit statistics using training observations only.
    training = df[df["split"] == "train"]

    statistics = (
        training
        .groupby("device_id")[source_column]
        .agg(["mean", "std"])
    )

    mean = df["device_id"].map(
        statistics["mean"]
    )

    std = df["device_id"].map(
        statistics["std"]
    )

    std = std.fillna(1.0).clip(
        lower=EPSILON
    )

    df[output_column] = (
        df[source_column] - mean
    ) / std

    return df


def engineer_features(df):
    print("Engineering anomaly features...")

    # Historical differences use only the previous
    # observation from the same smart meter.
    df["demand_change"] = (
        df.groupby("device_id")["demand_kw"]
        .diff()
        .fillna(0)
    )

    df["power_change"] = (
        df.groupby("device_id")["active_power_kw"]
        .diff()
        .fillna(0)
    )

    mappings = {
        "voltage_v": "voltage_deviation",
        "power_factor": "power_factor_deviation",
        "current_a": "current_device_zscore",
        "active_power_kw": "power_device_zscore",
        "demand_kw": "demand_device_zscore",
        "temperature_c": "temperature_device_zscore",
        "demand_change": "demand_change_zscore",
        "power_change": "power_change_zscore",
    }

    for source, output in mappings.items():
        df = device_normalise(
            df,
            source,
            output,
        )

    hour = (
        df["timestamp"].dt.hour
        + df["timestamp"].dt.minute / 60
    )

    df["hour_sin"] = np.sin(
        2 * np.pi * hour / 24
    )

    df["hour_cos"] = np.cos(
        2 * np.pi * hour / 24
    )

    df["is_weekend"] = (
        df["timestamp"].dt.dayofweek >= 5
    ).astype(int)

    if not np.isfinite(
        df[FEATURE_COLUMNS].to_numpy()
    ).all():
        raise ValueError(
            "Invalid engineered features"
        )

    return df


def create_summary(df):
    splits = {}

    for split in [
        "train",
        "validation",
        "test",
    ]:
        subset = df[df["split"] == split]

        anomaly_count = int(
            subset[TARGET_COLUMN].sum()
        )

        splits[split] = {
            "readings": len(subset),
            "anomalies": anomaly_count,
            "normal_readings": (
                len(subset) - anomaly_count
            ),
            "anomaly_rate_pct": round(
                anomaly_count / len(subset) * 100,
                4,
            ),
            "start": (
                subset["timestamp"]
                .min()
                .isoformat()
            ),
            "end": (
                subset["timestamp"]
                .max()
                .isoformat()
            ),
        }

    summary = {
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "total_readings": len(df),
        "total_devices": int(
            df["device_id"].nunique()
        ),
        "total_anomalies": int(
            df[TARGET_COLUMN].sum()
        ),
        "feature_count": len(FEATURE_COLUMNS),
        "features": FEATURE_COLUMNS,
        "splits": splits,
    }

    return summary


def main():
    print("=" * 60)
    print("ECOGRID ANOMALY DATA PREPARATION")
    print("=" * 60)

    df = load_dataset()

    df = assign_splits(df)

    df = engineer_features(df)

    df = df.sort_values(
        ["timestamp", "device_id"]
    ).reset_index(drop=True)

    columns = [
        "timestamp",
        "device_id",
        "building_id",
        "building_type",
        "split",
        TARGET_COLUMN,
        *RAW_FEATURES,
        *FEATURE_COLUMNS,
    ]

    df[columns].to_csv(
        ANOMALY_DATASET,
        index=False,
    )

    summary = create_summary(df)

    with open(
        ANOMALY_DATA_SUMMARY_PATH,
        "w",
    ) as file:
        json.dump(summary, file, indent=2)

    print(json.dumps(summary, indent=2))

    print("\nSaved dataset:")
    print(ANOMALY_DATASET)

    print("\nData preparation completed.")


if __name__ == "__main__":
    main()
