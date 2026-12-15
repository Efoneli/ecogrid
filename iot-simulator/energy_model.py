import numpy as np

from config import (
    ANOMALY_PROBABILITY,
    ANOMALY_MULTIPLIER_MIN,
    ANOMALY_MULTIPLIER_MAX,
    NOMINAL_VOLTAGE,
    POWER_FACTOR_MIN,
    POWER_FACTOR_MAX,
    SAMPLING_INTERVAL_MINUTES,
)


def gaussian_peak(hour, centre, width):
    return np.exp(
        -0.5 * ((hour - centre) / width) ** 2
    )


def consumption_profile(building_type, hour, weekday):

    if building_type == "household":
        return (
            0.55 * gaussian_peak(hour, 7, 1.8)
            + 0.95 * gaussian_peak(hour, 19, 2.5)
            + 0.12
        )

    if building_type == "school":
        if weekday >= 5:
            return 0.03

        return (
            0.95 * gaussian_peak(hour, 12, 3)
            + 0.04
        )

    if building_type == "business":
        weekend_factor = 0.65 if weekday >= 5 else 1.0

        return weekend_factor * (
            0.85 * gaussian_peak(hour, 13, 4)
            + 0.08
        )

    return 0.1


def generate_environment(timestamp, rng):

    hour = timestamp.hour + timestamp.minute / 60

    temperature = (
        28
        + 5 * np.sin(
            2 * np.pi * (hour - 9) / 24
        )
        + rng.normal(0, 0.8)
    )

    daylight = max(
        0,
        np.sin(np.pi * (hour - 6) / 12)
    ) if 6 <= hour <= 18 else 0

    cloud_factor = rng.uniform(0.55, 1.0)

    return {
        "temperature_c": float(temperature),
        "solar_irradiance_factor": float(
            daylight * cloud_factor
        ),
    }


def generate_reading(
    device,
    timestamp,
    environment,
    grid_available,
    rng,
):
    hour = timestamp.hour + timestamp.minute / 60
    weekday = timestamp.weekday()

    interval_hours = SAMPLING_INTERVAL_MINUTES / 60

    profile = consumption_profile(
        device["building_type"],
        hour,
        weekday,
    )

    profile = float(np.clip(profile, 0, 1))

    # Calculate requested electricity demand
    demand_kw = (
        device["base_load_kw"]
        + (
            device["peak_load_kw"]
            - device["base_load_kw"]
        ) * profile
    )

    demand_kw *= device["load_multiplier"]

    # Additional cooling demand during hot periods
    cooling_factor = max(
        0,
        environment["temperature_c"] - 30
    ) * 0.025

    demand_kw *= 1 + cooling_factor
    demand_kw *= rng.uniform(0.9, 1.1)

    # Inject labelled synthetic anomalies
    is_anomaly = bool(
        rng.random() < ANOMALY_PROBABILITY
    )

    if is_anomaly:
        demand_kw *= rng.uniform(
            ANOMALY_MULTIPLIER_MIN,
            ANOMALY_MULTIPLIER_MAX,
        )

    demand_kw = max(0, demand_kw)

    demand_kwh = demand_kw * interval_hours

    # Available solar generation
    solar_generation_kw = (
        device["solar_capacity_kw"]
        * environment["solar_irradiance_factor"]
    )

    solar_generation_kwh = (
        solar_generation_kw * interval_hours
    )

    # Allocate solar energy first
    solar_used_kwh = min(
        demand_kwh,
        solar_generation_kwh,
    )

    remaining_demand = max(
        0,
        demand_kwh - solar_used_kwh,
    )

    grid_energy_kwh = 0.0
    generator_energy_kwh = 0.0

    if grid_available:
        grid_energy_kwh = remaining_demand

    elif device["has_generator"]:
        generator_energy_kwh = remaining_demand

    # Actual electricity delivered
    consumption_kwh = (
        solar_used_kwh
        + grid_energy_kwh
        + generator_energy_kwh
    )

    unmet_demand_kwh = max(
        0,
        demand_kwh - consumption_kwh,
    )

    active_power_kw = (
        consumption_kwh / interval_hours
    )

    # Simplified single-phase electrical model
    power_factor = rng.uniform(
        POWER_FACTOR_MIN,
        POWER_FACTOR_MAX,
    )

    voltage_v = (
        NOMINAL_VOLTAGE + rng.normal(0, 4)
        if active_power_kw > 0
        else 0
    )

    current_a = (
        active_power_kw * 1000
        / (voltage_v * power_factor)
        if voltage_v > 0
        else 0
    )

    return {
        "timestamp": timestamp.isoformat(),
        "device_id": device["device_id"],
        "building_id": device["building_id"],
        "building_type": device["building_type"],

        "voltage_v": round(float(voltage_v), 3),
        "current_a": round(float(current_a), 3),
        "power_factor": round(float(power_factor), 4),

        "active_power_kw": round(
            float(active_power_kw), 4
        ),
        "demand_kw": round(float(demand_kw), 4),
        "demand_kwh": round(float(demand_kwh), 4),
        "consumption_kwh": round(
            float(consumption_kwh), 4
        ),

        "solar_generation_kwh": round(
            float(solar_generation_kwh), 4
        ),
        "solar_used_kwh": round(
            float(solar_used_kwh), 4
        ),
        "grid_energy_kwh": round(
            float(grid_energy_kwh), 4
        ),
        "generator_energy_kwh": round(
            float(generator_energy_kwh), 4
        ),
        "unmet_demand_kwh": round(
            float(unmet_demand_kwh), 4
        ),

        "temperature_c": round(
            environment["temperature_c"], 2
        ),
        "grid_available": bool(grid_available),
        "is_anomaly": is_anomaly,
    }
