
import json
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from forecast_engine import load_historical_demand
from train_forecasting import calculate_metrics


ML_DIR = Path(__file__).resolve().parent

METRICS_DIR = ML_DIR / "outputs" / "metrics"
PREDICTIONS_DIR = ML_DIR / "outputs" / "predictions"
FIGURES_DIR = ML_DIR / "outputs" / "figures"

WEEKLY_LAG = 672


def main():
    print("=" * 60)
    print("ECOGRID WEEKLY BASELINE VALIDATION")
    print("=" * 60)

    demand = load_historical_demand().sort_index()

    demand.index = pd.to_datetime(
        demand.index,
        utc=True,
    ).tz_convert("Africa/Lagos")

    if not demand.index.is_unique:
        raise ValueError("Duplicate historical timestamps")

    results = pd.read_csv(
        PREDICTIONS_DIR / "day_ahead_backtest.csv"
    )

    results["timestamp"] = pd.to_datetime(
        results["timestamp"],
        utc=True,
    ).dt.tz_convert("Africa/Lagos")

    # Retrieve demand at exactly the same time
    # seven days before each prediction.

    weekly_timestamps = pd.DatetimeIndex(
        results["timestamp"] - pd.Timedelta(days=7)
    )

    weekly_predictions = demand.reindex(
        weekly_timestamps
    )

    if weekly_predictions.isna().any():
        raise ValueError(
            "Missing historical weekly observations"
        )

    results["weekly_naive_kw"] = (
        weekly_predictions.to_numpy()
    )

    actual = results["actual_kw"]

    metrics = {
        "Persistence": calculate_metrics(
            actual,
            results["persistence_kw"],
        ),

        "Daily Seasonal Naive": calculate_metrics(
            actual,
            results["seasonal_naive_kw"],
        ),

        "Weekly Seasonal Naive": calculate_metrics(
            actual,
            results["weekly_naive_kw"],
        ),

        "Random Forest": calculate_metrics(
            actual,
            results["model_kw"],
        ),
    }

    weekly_rmse = metrics[
        "Weekly Seasonal Naive"
    ]["rmse"]

    forest_rmse = metrics[
        "Random Forest"
    ]["rmse"]

    improvement = (
        (weekly_rmse - forest_rmse)
        / weekly_rmse * 100
        if weekly_rmse > 0
        else None
    )

    weekly_correlation = demand.corr(
        demand.shift(WEEKLY_LAG)
    )

    report = {
        "experiment": "weekly_seasonality_validation",
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "forecast_horizon_hours": 24,
        "weekly_lag_intervals": WEEKLY_LAG,
        "evaluated_predictions": len(results),
        "test_windows": int(
            results["window"].nunique()
        ),

        "weekly_demand_autocorrelation": round(
            float(weekly_correlation),
            6,
        ),

        "models": metrics,

        "random_forest_rmse_improvement_over_weekly_naive_pct": (
            round(improvement, 2)
            if improvement is not None
            else None
        ),

        "lowest_test_rmse_model": min(
            metrics,
            key=lambda name: metrics[name]["rmse"],
        ),
    }

    with open(
        METRICS_DIR / "forecast_validation.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(report, file, indent=2)

    results.to_csv(
        PREDICTIONS_DIR / "validated_day_ahead_backtest.csv",
        index=False,
    )

    # Model comparison chart

    names = list(metrics.keys())

    rmse_values = [
        metrics[name]["rmse"]
        for name in names
    ]

    fig, ax = plt.subplots(figsize=(11, 6))

    bars = ax.bar(
        names,
        rmse_values,
        color=[
            "#94a3b8",
            "#2563eb",
            "#d97706",
            "#059669",
        ],
    )

    ax.bar_label(
        bars,
        fmt="%.4f",
        padding=5,
    )

    ax.set_title(
        "EcoGrid Day-Ahead Forecast: Extended Benchmark"
    )

    ax.set_ylabel("RMSE (kW)")
    ax.set_ylim(0, max(rmse_values) * 1.15)
    ax.grid(axis="y", alpha=0.2)

    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "15_extended_forecast_benchmark.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)

    # Compare predictions for the first test window

    first_window = results[
        results["window"] == 1
    ]

    fig, ax = plt.subplots(figsize=(15, 6))

    ax.plot(
        first_window["timestamp"],
        first_window["actual_kw"],
        label="Actual demand",
        color="#0f172a",
        linewidth=2.5,
    )

    ax.plot(
        first_window["timestamp"],
        first_window["model_kw"],
        label="Random Forest",
        color="#059669",
        linewidth=2,
        linestyle="--",
    )

    ax.plot(
        first_window["timestamp"],
        first_window["weekly_naive_kw"],
        label="Weekly Seasonal Naive",
        color="#d97706",
        linewidth=2,
        linestyle=":",
    )

    ax.set_title(
        "Random Forest vs Weekly Seasonal Naive"
    )

    ax.set_xlabel("Time (WAT)")
    ax.set_ylabel("Demand (kW)")
    ax.legend()
    ax.grid(alpha=0.2)

    fig.autofmt_xdate()
    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "16_weekly_baseline_comparison.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)

    print("\nVALIDATION RESULTS")
    print(json.dumps(report, indent=2))

    print("\nGenerated files:")
    print("forecast_validation.json")
    print("validated_day_ahead_backtest.csv")
    print("15_extended_forecast_benchmark.png")
    print("16_weekly_baseline_comparison.png")

    print("\nForecast validation completed successfully.")


if __name__ == "__main__":
    main()
