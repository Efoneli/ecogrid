import json

import numpy as np
import pandas as pd

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import seaborn as sns

from config import (
    COMMUNITY_DATASET,
    BUILDING_TYPE_DATASET,
    FIGURES_DIR,
    METRICS_DIR,
    COLORS,
    FIGURE_DPI,
    TIMEZONE,
)

sns.set_theme(style="whitegrid")

plt.rcParams.update({
    "figure.figsize": (13, 6),
    "axes.titlesize": 16,
    "axes.labelsize": 12,
    "font.size": 11,
    "axes.spines.top": False,
    "axes.spines.right": False,
})


def save_figure(filename):

    figure = plt.gcf()

    figure.text(
        0.5,
        0.01,
        "EcoGrid Research Prototype | "
        "Synthetic energy measurements",
        ha="center",
        fontsize=9,
        color="#64748b",
    )

    plt.tight_layout(
        rect=[0, 0.04, 1, 1]
    )

    path = FIGURES_DIR / filename

    plt.savefig(
        path,
        dpi=FIGURE_DPI,
        bbox_inches="tight",
    )

    plt.close()

    print(f"Generated: {filename}")


def load_data():

    community = pd.read_csv(
        COMMUNITY_DATASET
    )

    buildings = pd.read_csv(
        BUILDING_TYPE_DATASET
    )

    for df in [community, buildings]:

        df["timestamp"] = (
            pd.to_datetime(
                df["timestamp"],
                utc=True,
            )
            .dt.tz_convert(TIMEZONE)
        )

        df["hour"] = df["timestamp"].dt.hour

        df["day_of_week"] = (
            df["timestamp"].dt.dayofweek
        )

        df["date"] = (
            df["timestamp"].dt.date
        )

    return community, buildings


def daily_energy_trends(community):

    daily = (
        community
        .set_index("timestamp")
        .resample("D")
        [["demand_kwh", "consumption_kwh"]]
        .sum()
    )

    plt.figure()

    plt.plot(
        daily.index,
        daily["demand_kwh"],
        label="Energy demand",
        color=COLORS["demand"],
        linewidth=1.8,
    )

    plt.plot(
        daily.index,
        daily["consumption_kwh"],
        label="Energy supplied",
        color=COLORS["primary"],
        linewidth=1.8,
    )

    plt.title(
        "Daily Community Energy Demand and Consumption"
    )

    plt.xlabel("Date")
    plt.ylabel("Energy (kWh)")
    plt.legend()

    save_figure("01_daily_energy_trends.png")


def hourly_demand_profile(community):

    hourly = (
        community.groupby("hour")["demand_kw"]
        .agg(["mean", "std"])
        .reset_index()
    )

    plt.figure()

    plt.plot(
        hourly["hour"],
        hourly["mean"],
        color=COLORS["primary"],
        linewidth=2.5,
        label="Mean demand",
    )

    plt.fill_between(
        hourly["hour"],
        hourly["mean"] - hourly["std"],
        hourly["mean"] + hourly["std"],
        color=COLORS["primary"],
        alpha=0.15,
        label="Mean ± 1 standard deviation",
    )

    plt.title(
        "Average Hourly Community Electricity Demand"
    )

    plt.xlabel("Hour of day (WAT)")
    plt.ylabel("Demand (kW)")

    plt.xticks(range(0, 24, 2))
    plt.legend()

    save_figure("02_hourly_demand_profile.png")


def building_demand_profiles(buildings):

    profiles = (
        buildings.groupby(
            ["building_type", "hour"]
        )["demand_kw"]
        .mean()
        .reset_index()
    )

    plt.figure()

    for building_type in [
        "household",
        "school",
        "business",
    ]:

        data = profiles[
            profiles["building_type"]
            == building_type
        ]

        plt.plot(
            data["hour"],
            data["demand_kw"],
            label=building_type.title(),
            color=COLORS[building_type],
            linewidth=2.5,
        )

    plt.title(
        "Aggregate Electricity Demand by Building Type"
    )

    plt.xlabel("Hour of day (WAT)")
    plt.ylabel("Total group demand (kW)")

    plt.xticks(range(0, 24, 2))
    plt.legend()

    save_figure("03_building_demand_profiles.png")


def energy_source_distribution(community):

    values = [
        community["grid_energy_kwh"].sum(),
        community["solar_used_kwh"].sum(),
        community["generator_energy_kwh"].sum(),
    ]

    plt.figure(figsize=(9, 7))

    plt.pie(
        values,
        labels=[
            "Grid",
            "Solar",
            "Generator",
        ],
        colors=[
            COLORS["grid"],
            COLORS["solar"],
            COLORS["generator"],
        ],
        autopct="%1.1f%%",
        startangle=90,
        wedgeprops={
            "width": 0.4,
            "edgecolor": "white",
        },
    )

    plt.title(
        "Community Energy Source Distribution"
    )

    save_figure("04_energy_source_distribution.png")


def demand_heatmap(community):

    heatmap = community.pivot_table(
        index="day_of_week",
        columns="hour",
        values="demand_kw",
        aggfunc="mean",
    )

    heatmap = heatmap.reindex(
        index=range(7),
        columns=range(24),
    )

    plt.figure(figsize=(15, 6))

    sns.heatmap(
        heatmap,
        cmap="YlGnBu",
        linewidths=0.3,
        yticklabels=[
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
        ],
        cbar_kws={
            "label": "Mean demand (kW)"
        },
    )

    plt.title(
        "Weekly Electricity Demand Patterns"
    )

    plt.xlabel("Hour of day (WAT)")
    plt.ylabel("Day of week")

    save_figure("05_weekly_demand_heatmap.png")


def solar_utilization(community):

    daily = (
        community
        .set_index("timestamp")
        .resample("D")
        [[
            "solar_generation_kwh",
            "solar_used_kwh",
        ]]
        .sum()
    )

    plt.figure()

    plt.plot(
        daily.index,
        daily["solar_generation_kwh"],
        label="Solar generated",
        color="#f59e0b",
        linewidth=2,
    )

    plt.plot(
        daily.index,
        daily["solar_used_kwh"],
        label="Solar utilized",
        color=COLORS["primary"],
        linewidth=2,
    )

    plt.fill_between(
        daily.index,
        daily["solar_used_kwh"],
        daily["solar_generation_kwh"],
        alpha=0.15,
        color="#f59e0b",
        label="Unused solar energy",
    )

    plt.title(
        "Daily Solar Generation and Utilization"
    )

    plt.xlabel("Date")
    plt.ylabel("Energy (kWh)")
    plt.legend()

    save_figure("06_solar_utilization.png")


def demand_distribution(community):

    plt.figure()

    sns.histplot(
        community["demand_kw"],
        bins=40,
        kde=True,
        color=COLORS["primary"],
    )

    plt.axvline(
        community["demand_kw"].mean(),
        color=COLORS["demand"],
        linestyle="--",
        label="Mean demand",
    )

    plt.title(
        "Distribution of Community Electricity Demand"
    )

    plt.xlabel("Demand (kW)")
    plt.ylabel("Frequency")
    plt.legend()

    save_figure("07_demand_distribution.png")


def correlation_analysis(community):

    columns = [
        "demand_kw",
        "temperature_c",
        "solar_generation_kwh",
        "grid_availability",
        "average_voltage_v",
        "average_power_factor",
    ]

    correlation = (
        community[columns].corr()
    )

    plt.figure(figsize=(10, 8))

    sns.heatmap(
        correlation,
        annot=True,
        fmt=".2f",
        cmap="coolwarm",
        center=0,
        vmin=-1,
        vmax=1,
        square=True,
    )

    plt.title(
        "Correlation Between Energy and Environmental Variables"
    )

    save_figure("08_correlation_matrix.png")


def grid_reliability_analysis(community):

    daily = (
        community
        .set_index("timestamp")
        .resample("D")
        .agg(
            demand_kwh=("demand_kwh", "sum"),
            consumption_kwh=(
                "consumption_kwh", "sum"
            ),
            grid_availability=(
                "grid_availability", "mean"
            ),
        )
    )

    daily["energy_reliability"] = (
        daily["consumption_kwh"]
        / daily["demand_kwh"]
        * 100
    )

    plt.figure()

    plt.plot(
        daily.index,
        daily["grid_availability"] * 100,
        label="Grid availability",
        color=COLORS["grid"],
        linewidth=1.8,
    )

    plt.plot(
        daily.index,
        daily["energy_reliability"],
        label="Energy reliability",
        color=COLORS["primary"],
        linewidth=2,
    )

    plt.title(
        "Grid Availability vs Energy Supply Reliability"
    )

    plt.xlabel("Date")
    plt.ylabel("Percentage (%)")
    plt.ylim(0, 105)
    plt.legend()

    save_figure("09_grid_reliability.png")


def anomaly_distribution(community):

    daily = (
        community
        .set_index("timestamp")
        .resample("D")["anomaly_count"]
        .sum()
    )

    plt.figure()

    plt.bar(
        daily.index,
        daily.values,
        color=COLORS["unmet"],
        alpha=0.8,
    )

    plt.title(
        "Daily Distribution of Injected Synthetic Anomalies"
    )

    plt.xlabel("Date")
    plt.ylabel("Injected anomaly count")

    save_figure("10_anomaly_distribution.png")


def generate_summary(community, buildings):

    total_demand = float(
        community["demand_kwh"].sum()
    )

    total_consumption = float(
        community["consumption_kwh"].sum()
    )

    total_solar_used = float(
        community["solar_used_kwh"].sum()
    )

    total_solar_generated = float(
        community["solar_generation_kwh"].sum()
    )

    hourly_demand = (
        community.groupby("hour")["demand_kw"]
        .mean()
    )

    peak_index = (
        community["demand_kw"].idxmax()
    )

    summary = {
        "data_source": "historical_simulation",
        "synthetic_data": True,

        "community_observations": int(
            len(community)
        ),

        "total_demand_kwh": round(
            total_demand, 2
        ),

        "total_consumption_kwh": round(
            total_consumption, 2
        ),

        "average_demand_kw": round(
            float(community["demand_kw"].mean()),
            2,
        ),

        "peak_demand_kw": round(
            float(community["demand_kw"].max()),
            2,
        ),

        "peak_demand_timestamp": (
            community.loc[
                peak_index,
                "timestamp",
            ].isoformat()
        ),

        "minimum_demand_kw": round(
            float(community["demand_kw"].min()),
            2,
        ),

        "average_peak_hour_wat": int(
            hourly_demand.idxmax()
        ),

        "average_lowest_hour_wat": int(
            hourly_demand.idxmin()
        ),

        "total_solar_generation_kwh": round(
            total_solar_generated, 2
        ),

        "total_solar_used_kwh": round(
            total_solar_used, 2
        ),

        "renewable_share_pct": (
            round(
                total_solar_used
                / total_consumption * 100,
                2,
            )
            if total_consumption > 0
            else None
        ),

        "solar_utilization_pct": (
            round(
                total_solar_used
                / total_solar_generated * 100,
                2,
            )
            if total_solar_generated > 0
            else None
        ),

        "energy_reliability_pct": (
            round(
                total_consumption
                / total_demand * 100,
                2,
            )
            if total_demand > 0
            else None
        ),

        "grid_availability_pct": round(
            float(
                community["grid_availability"].mean()
            ) * 100,
            2,
        ),

        "total_unmet_demand_kwh": round(
            float(
                community["unmet_demand_kwh"].sum()
            ),
            2,
        ),

        "synthetic_anomaly_count": int(
            community["anomaly_count"].sum()
        ),

        "building_type_consumption_kwh": {
            str(key): round(float(value), 2)
            for key, value in (
                buildings
                .groupby("building_type")
                ["consumption_kwh"]
                .sum()
                .items()
            )
        },
    }

    output_path = (
        METRICS_DIR / "eda_summary.json"
    )

    with open(output_path, "w") as file:

        json.dump(
            summary,
            file,
            indent=2,
            allow_nan=False,
        )

    print("\nRESEARCH SUMMARY")

    print(
        json.dumps(
            summary,
            indent=2,
        )
    )

    return summary


def main():

    print("=" * 60)
    print("EcoGrid Exploratory Data Analysis")
    print("=" * 60)

    community, buildings = load_data()

    daily_energy_trends(community)

    hourly_demand_profile(community)

    building_demand_profiles(buildings)

    energy_source_distribution(community)

    demand_heatmap(community)

    solar_utilization(community)

    demand_distribution(community)

    correlation_analysis(community)

    grid_reliability_analysis(community)

    anomaly_distribution(community)

    generate_summary(
        community,
        buildings,
    )

    print("\n" + "=" * 60)
    print("EXPLORATORY DATA ANALYSIS COMPLETE")
    print("=" * 60)

    print(f"Figures saved to: {FIGURES_DIR}")
    print(f"Metrics saved to: {METRICS_DIR}")


if __name__ == "__main__":
    main()