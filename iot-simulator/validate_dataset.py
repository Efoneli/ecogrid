import numpy as np
import pandas as pd

from config import (
    DATASET_DIR,
    SIMULATION_DAYS,
    SAMPLING_INTERVAL_MINUTES,
    BUILDING_CONFIG,
)


def validate_dataset():

    df = pd.read_csv(
        DATASET_DIR / "energy_readings.csv"
    )

    device_count = sum(
        item["count"]
        for item in BUILDING_CONFIG.values()
    )

    expected_rows = (
        SIMULATION_DAYS
        * (24 * 60 // SAMPLING_INTERVAL_MINUTES)
        * device_count
    )

    source_energy = (
        df["solar_used_kwh"]
        + df["grid_energy_kwh"]
        + df["generator_energy_kwh"]
    )

    demand_balance = (
        df["consumption_kwh"]
        + df["unmet_demand_kwh"]
    )

    timestamps = pd.to_datetime(
        df["timestamp"],
        utc=True,
        errors="coerce",
    )

    checks = {
        "Correct number of readings":
            len(df) == expected_rows,

        "Correct number of devices":
            df["device_id"].nunique() == device_count,

        "No missing values":
            not df.isnull().any().any(),

        "Valid timestamps":
            timestamps.notna().all(),

        "No duplicate device timestamps":
            not df.duplicated(
                subset=["device_id", "timestamp"]
            ).any(),

        "Non-negative consumption":
            (df["consumption_kwh"] >= 0).all(),

        "Valid power factors":
            df["power_factor"].between(0, 1).all(),

        "Energy source balance":
            np.allclose(
                source_energy,
                df["consumption_kwh"],
                atol=0.0003,
                rtol=0,
            ),

        "Electricity demand balance":
            np.allclose(
                demand_balance,
                df["demand_kwh"],
                atol=0.0003,
                rtol=0,
            ),

        "Solar usage within generation":
            (
                df["solar_used_kwh"]
                <= df["solar_generation_kwh"] + 0.0001
            ).all(),

        "No grid energy during outages":
            (
                df.loc[
                    ~df["grid_available"],
                    "grid_energy_kwh",
                ] == 0
            ).all(),
    }

    print("\nECOGRID DATASET VALIDATION")
    print("=" * 45)

    for name, passed in checks.items():
        status = "PASS" if passed else "FAIL"
        print(f"[{status}] {name}")

    print("\nDATASET STATISTICS")
    print("=" * 45)

    print(f"Total readings: {len(df):,}")
    print(f"Devices: {df['device_id'].nunique()}")
    print(f"Anomalies: {df['is_anomaly'].sum():,}")

    print(
        "Total consumption: "
        f"{df['consumption_kwh'].sum():,.2f} kWh"
    )

    print(
        "Total unmet demand: "
        f"{df['unmet_demand_kwh'].sum():,.2f} kWh"
    )

    print(
        "Grid availability: "
        f"{df['grid_available'].mean() * 100:.2f}%"
    )

    if all(checks.values()):
        print("\nAll validation checks passed.")
    else:
        raise ValueError(
            "Dataset failed one or more validation checks."
        )


if __name__ == "__main__":
    validate_dataset()
