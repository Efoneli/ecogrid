import time

import numpy as np
import pandas as pd

from config import (
    DATASET_DIR,
    RANDOM_SEED,
    SIMULATION_DAYS,
    SAMPLING_INTERVAL_MINUTES,
    START_DATE,
    TIMEZONE,
)

from devices import generate_devices

from energy_model import (
    generate_environment,
    generate_reading,
)


def generate_grid_schedule(timestamps, rng):
    """
    Generate synthetic community-wide grid availability.

    Outages persist across multiple sampling intervals
    instead of being independently generated every time.
    """

    schedule = []
    grid_available = True

    for _ in timestamps:

        if grid_available:
            if rng.random() < 0.035:
                grid_available = False
        else:
            if rng.random() < 0.15:
                grid_available = True

        schedule.append(grid_available)

    return schedule


def generate_dataset():

    start_time = time.perf_counter()

    rng = np.random.default_rng(RANDOM_SEED)
    devices = generate_devices()

    intervals_per_day = (
        24 * 60 // SAMPLING_INTERVAL_MINUTES
    )

    total_intervals = (
        SIMULATION_DAYS * intervals_per_day
    )

    timestamps = pd.date_range(
        start=START_DATE,
        periods=total_intervals,
        freq=f"{SAMPLING_INTERVAL_MINUTES}min",
        tz=TIMEZONE,
    )

    grid_schedule = generate_grid_schedule(
        timestamps,
        rng,
    )

    readings = []

    print("Starting EcoGrid simulation...")
    print(f"Devices: {len(devices)}")
    print(f"Simulation days: {SIMULATION_DAYS}")
    print(f"Time intervals: {total_intervals}")

    for index, timestamp in enumerate(timestamps):

        environment = generate_environment(
            timestamp,
            rng,
        )

        grid_available = grid_schedule[index]

        for device in devices:

            reading = generate_reading(
                device=device,
                timestamp=timestamp,
                environment=environment,
                grid_available=grid_available,
                rng=rng,
            )

            readings.append(reading)

        if (index + 1) % intervals_per_day == 0:
            completed_days = (
                (index + 1) // intervals_per_day
            )

            if completed_days % 10 == 0:
                print(
                    f"Completed day "
                    f"{completed_days}/{SIMULATION_DAYS}"
                )

    df = pd.DataFrame(readings)

    readings_path = (
        DATASET_DIR / "energy_readings.csv"
    )

    devices_path = DATASET_DIR / "devices.csv"

    df.to_csv(readings_path, index=False)

    pd.DataFrame(devices).to_csv(
        devices_path,
        index=False,
    )

    elapsed = time.perf_counter() - start_time

    print("\nSimulation completed successfully!")
    print(f"Total readings: {len(df):,}")
    print(f"Total devices: {len(devices)}")
    print(f"Execution time: {elapsed:.2f} seconds")

    print("\nDataset files:")
    print(readings_path)
    print(devices_path)

    print("\nSample readings:")
    print(df.head().to_string(index=False))

    print("\nEnergy summary:")

    print(
        df.groupby("building_type")[
            [
                "demand_kwh",
                "consumption_kwh",
                "solar_used_kwh",
                "grid_energy_kwh",
                "generator_energy_kwh",
                "unmet_demand_kwh",
            ]
        ].sum().round(2)
    )


if __name__ == "__main__":
    generate_dataset()
