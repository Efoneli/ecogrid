import json

import numpy as np
import pandas as pd

from config import (
    HISTORICAL_DATASET,
    COMMUNITY_DATASET,
    BUILDING_TYPE_DATASET,
    METRICS_DIR,
    EXPECTED_DEVICES,
    EXPECTED_TOTAL_READINGS,
    EXPECTED_TIMESTEPS,
    SAMPLING_INTERVAL_MINUTES,
    TIMEZONE,
)

REQUIRED_COLUMNS = [
    "timestamp",
    "device_id",
    "building_id",
    "building_type",
    "voltage_v",
    "current_a",
    "power_factor",
    "active_power_kw",
    "demand_kw",
    "demand_kwh",
    "consumption_kwh",
    "solar_generation_kwh",
    "solar_used_kwh",
    "grid_energy_kwh",
    "generator_energy_kwh",
    "unmet_demand_kwh",
    "temperature_c",
    "grid_available",
    "is_anomaly",
]

ENERGY_COLUMNS = [
    "demand_kwh",
    "consumption_kwh",
    "solar_generation_kwh",
    "solar_used_kwh",
    "grid_energy_kwh",
    "generator_energy_kwh",
    "unmet_demand_kwh",
]


def parse_boolean(series):
    normalized = (
        series.astype(str)
        .str.strip()
        .str.lower()
    )

    result = normalized.map({
        "true": True,
        "false": False,
        "1": True,
        "0": False,
    })

    if result.isna().any():
        raise ValueError(
            f"Invalid boolean values in {series.name}"
        )

    return result.astype(bool)


def load_dataset():

    print("\nLoading historical dataset...")

    if not HISTORICAL_DATASET.exists():
        raise FileNotFoundError(
            f"Dataset not found: {HISTORICAL_DATASET}"
        )

    df = pd.read_csv(HISTORICAL_DATASET)

    missing_columns = [
        column
        for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing columns: {missing_columns}"
        )

    df["timestamp"] = (
        pd.to_datetime(
            df["timestamp"],
            utc=True,
            errors="raise",
        )
        .dt.tz_convert(TIMEZONE)
    )

    numeric_columns = [
        "voltage_v",
        "current_a",
        "power_factor",
        "active_power_kw",
        "demand_kw",
        "temperature_c",
        *ENERGY_COLUMNS,
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="raise",
        )

    df["grid_available"] = parse_boolean(
        df["grid_available"]
    )

    df["is_anomaly"] = parse_boolean(
        df["is_anomaly"]
    )

    df = df.sort_values(
        ["timestamp", "device_id"]
    ).reset_index(drop=True)

    print(f"Loaded {len(df):,} readings")

    return df


def validate_dataset(df):

    print("\nValidating dataset...")

    missing_values = int(
        df[REQUIRED_COLUMNS].isna().sum().sum()
    )

    duplicate_readings = int(
        df.duplicated(
            subset=["timestamp", "device_id"]
        ).sum()
    )

    unique_devices = df["device_id"].nunique()

    unique_timestamps = df["timestamp"].nunique()

    devices_per_timestamp = (
        df.groupby("timestamp")["device_id"]
        .nunique()
    )

    incomplete_intervals = int(
        (
            devices_per_timestamp
            != EXPECTED_DEVICES
        ).sum()
    )

    timestamps = (
        df["timestamp"]
        .drop_duplicates()
        .sort_values()
    )

    timestamp_differences = (
        timestamps.diff().dropna()
    )

    irregular_intervals = int(
        (
            timestamp_differences
            != pd.Timedelta(
                minutes=SAMPLING_INTERVAL_MINUTES
            )
        ).sum()
    )

    negative_energy_values = int(
        (df[ENERGY_COLUMNS] < 0).sum().sum()
    )

    numeric_values = df.select_dtypes(
        include="number"
    )

    non_finite_values = int(
        (~np.isfinite(numeric_values)).sum().sum()
    )

    device_counts = (
        df[["device_id", "building_type"]]
        .drop_duplicates()
        ["building_type"]
        .value_counts()
        .to_dict()
    )

    report = {
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "total_readings": int(len(df)),
        "expected_readings": EXPECTED_TOTAL_READINGS,
        "unique_devices": int(unique_devices),
        "unique_timestamps": int(unique_timestamps),
        "missing_values": missing_values,
        "duplicate_readings": duplicate_readings,
        "incomplete_intervals": incomplete_intervals,
        "irregular_intervals": irregular_intervals,
        "negative_energy_values": negative_energy_values,
        "non_finite_values": non_finite_values,
        "building_distribution": device_counts,
        "start_date": df["timestamp"].min().isoformat(),
        "end_date": df["timestamp"].max().isoformat(),
        "synthetic_anomalies": int(
            df["is_anomaly"].sum()
        ),
    }

    print(json.dumps(report, indent=2))

    valid = all([
        len(df) == EXPECTED_TOTAL_READINGS,
        unique_devices == EXPECTED_DEVICES,
        unique_timestamps == EXPECTED_TIMESTEPS,
        missing_values == 0,
        duplicate_readings == 0,
        incomplete_intervals == 0,
        irregular_intervals == 0,
        negative_energy_values == 0,
        non_finite_values == 0,
        device_counts == {
            "household": 15,
            "school": 4,
            "business": 5,
        },
    ])

    report["validation_passed"] = bool(valid)

    report_path = (
        METRICS_DIR / "dataset_validation.json"
    )

    with open(report_path, "w") as file:
        json.dump(report, file, indent=2)

    if not valid:
        raise ValueError(
            "Dataset validation failed. "
            "Check the validation report."
        )

    print("\nDataset validation passed.")

    return report


def add_performance_metrics(df):

    df = df.copy()

    df["renewable_share_pct"] = np.where(
        df["consumption_kwh"] > 0,
        df["solar_used_kwh"]
        / df["consumption_kwh"] * 100,
        np.nan,
    )

    df["energy_reliability_pct"] = np.where(
        df["demand_kwh"] > 0,
        df["consumption_kwh"]
        / df["demand_kwh"] * 100,
        np.nan,
    )

    df["grid_availability_pct"] = (
        df["grid_availability"] * 100
    )

    return df


def aggregate_community(df):

    print("\nAggregating community energy data...")

    community = (
        df.groupby("timestamp")
        .agg(
            demand_kw=("demand_kw", "sum"),
            active_power_kw=("active_power_kw", "sum"),

            demand_kwh=("demand_kwh", "sum"),
            consumption_kwh=("consumption_kwh", "sum"),

            solar_generation_kwh=(
                "solar_generation_kwh", "sum"
            ),

            solar_used_kwh=(
                "solar_used_kwh", "sum"
            ),

            grid_energy_kwh=(
                "grid_energy_kwh", "sum"
            ),

            generator_energy_kwh=(
                "generator_energy_kwh", "sum"
            ),

            unmet_demand_kwh=(
                "unmet_demand_kwh", "sum"
            ),

            temperature_c=("temperature_c", "mean"),

            average_voltage_v=("voltage_v", "mean"),

            average_power_factor=(
                "power_factor", "mean"
            ),

            grid_availability=(
                "grid_available", "mean"
            ),

            anomaly_count=("is_anomaly", "sum"),

            reporting_devices=(
                "device_id", "nunique"
            ),
        )
        .reset_index()
        .sort_values("timestamp")
    )

    community = add_performance_metrics(
        community
    )

    community.to_csv(
        COMMUNITY_DATASET,
        index=False,
    )

    print(
        f"Community observations: "
        f"{len(community):,}"
    )

    print(f"Saved: {COMMUNITY_DATASET}")

    return community


def aggregate_building_types(df):

    print("\nAggregating building type data...")

    buildings = (
        df.groupby(
            ["timestamp", "building_type"]
        )
        .agg(
            demand_kw=("demand_kw", "sum"),
            demand_kwh=("demand_kwh", "sum"),

            consumption_kwh=(
                "consumption_kwh", "sum"
            ),

            solar_generation_kwh=(
                "solar_generation_kwh", "sum"
            ),

            solar_used_kwh=(
                "solar_used_kwh", "sum"
            ),

            grid_energy_kwh=(
                "grid_energy_kwh", "sum"
            ),

            generator_energy_kwh=(
                "generator_energy_kwh", "sum"
            ),

            unmet_demand_kwh=(
                "unmet_demand_kwh", "sum"
            ),

            grid_availability=(
                "grid_available", "mean"
            ),

            reporting_devices=(
                "device_id", "nunique"
            ),

            anomaly_count=("is_anomaly", "sum"),
        )
        .reset_index()
    )

    buildings = add_performance_metrics(
        buildings
    )

    buildings.to_csv(
        BUILDING_TYPE_DATASET,
        index=False,
    )

    print(
        f"Building type observations: "
        f"{len(buildings):,}"
    )

    print(f"Saved: {BUILDING_TYPE_DATASET}")

    return buildings


def main():

    print("=" * 60)
    print("EcoGrid Machine Learning Engine")
    print("Stage 1: Historical Data Preparation")
    print("=" * 60)

    df = load_dataset()

    validate_dataset(df)

    community = aggregate_community(df)

    buildings = aggregate_building_types(df)

    print("\n" + "=" * 60)
    print("DATA PREPARATION COMPLETE")
    print("=" * 60)

    print(f"Raw readings: {len(df):,}")

    print(
        f"Community observations: "
        f"{len(community):,}"
    )

    print(
        f"Building type observations: "
        f"{len(buildings):,}"
    )

    print(
        f"Total community demand: "
        f"{community['demand_kwh'].sum():,.2f} kWh"
    )

    print(
        f"Total community consumption: "
        f"{community['consumption_kwh'].sum():,.2f} kWh"
    )

    print(
        f"Peak community demand: "
        f"{community['demand_kw'].max():,.2f} kW"
    )


if __name__ == "__main__":
    main()