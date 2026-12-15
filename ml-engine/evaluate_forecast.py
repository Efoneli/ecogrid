
import json
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from forecast_engine import (
    ForecastEngine,
    load_historical_demand,
    FORECAST_STEPS,
)

from train_forecasting import calculate_metrics


ML_DIR = Path(__file__).resolve().parent

METRICS_DIR = ML_DIR / "outputs" / "metrics"
FIGURES_DIR = ML_DIR / "outputs" / "figures"
PREDICTIONS_DIR = ML_DIR / "outputs" / "predictions"

for directory in [
    METRICS_DIR,
    FIGURES_DIR,
    PREDICTIONS_DIR,
]:
    directory.mkdir(parents=True, exist_ok=True)


def create_backtest_chart(results, model_name):
    first_window = results[
        results["window"] == 1
    ]

    fig, ax = plt.subplots(figsize=(15, 6))

    ax.plot(
        first_window["timestamp"],
        first_window["actual_kw"],
        label="Actual demand",
        color="#0f172a",
        linewidth=2,
    )

    ax.plot(
        first_window["timestamp"],
        first_window["model_kw"],
        label=model_name,
        color="#059669",
        linewidth=2,
    )

    ax.plot(
        first_window["timestamp"],
        first_window["seasonal_naive_kw"],
        label="Seasonal naive",
        color="#2563eb",
        linestyle="--",
    )

    ax.plot(
        first_window["timestamp"],
        first_window["persistence_kw"],
        label="Persistence",
        color="#94a3b8",
        linestyle=":",
    )

    ax.set_title(
        "EcoGrid 24-Hour Forecast Backtesting"
    )

    ax.set_xlabel("Time (WAT)")
    ax.set_ylabel("Demand (kW)")
    ax.legend()
    ax.grid(alpha=0.2)

    fig.autofmt_xdate()
    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "13_recursive_forecast_backtest.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)


def main():
    print("=" * 60)
    print("ECOGRID 24-HOUR FORECAST EVALUATION")
    print("=" * 60)

    engine = ForecastEngine()
    demand = load_historical_demand()

    features = pd.read_csv(
        ML_DIR / "data" / "forecasting_features.csv"
    )

    features["timestamp"] = pd.to_datetime(
        features["timestamp"],
        utc=True,
    ).dt.tz_convert("Africa/Lagos")

    features = features.sort_values("timestamp")

    # Match the original chronological split
    train_end = int(len(features) * 0.70)

    validation_end = (
        train_end + int(len(features) * 0.15)
    )

    test_start = features.iloc[
        validation_end
    ]["timestamp"]

    test_start_index = demand.index.get_loc(
        test_start
    )

    print(f"Selected model: {engine.model_name}")
    print(f"Test period starts: {test_start}")
    print("Forecast horizon: 24 hours")

    all_results = []

    window_number = 0

    # Non-overlapping 24-hour test windows
    for start in range(
        test_start_index,
        len(demand) - FORECAST_STEPS + 1,
        FORECAST_STEPS,
    ):
        window_number += 1

        history = demand.iloc[:start]

        actual = demand.iloc[
            start:start + FORECAST_STEPS
        ]

        forecast = engine.forecast(
            history,
            steps=FORECAST_STEPS,
        )

        if not pd.DatetimeIndex(
            forecast["timestamp"]
        ).equals(actual.index):
            raise ValueError("Forecast timestamp mismatch")

        persistence = np.repeat(
            history.iloc[-1],
            FORECAST_STEPS,
        )

        seasonal_naive = history.iloc[
            -FORECAST_STEPS:
        ].to_numpy()

        window_results = pd.DataFrame({
            "window": window_number,
            "timestamp": actual.index,
            "horizon_step": np.arange(
                1,
                FORECAST_STEPS + 1,
            ),
            "actual_kw": actual.to_numpy(),
            "model_kw": forecast[
                "predicted_demand_kw"
            ].to_numpy(),
            "persistence_kw": persistence,
            "seasonal_naive_kw": seasonal_naive,
        })

        all_results.append(window_results)

        print(
            f"Window {window_number}: "
            f"{actual.index[0]} completed"
        )

    if not all_results:
        raise ValueError("No complete test windows")

    results = pd.concat(
        all_results,
        ignore_index=True,
    )

    actual = results["actual_kw"]

    metrics = {
        "Persistence": calculate_metrics(
            actual,
            results["persistence_kw"],
        ),

        "Seasonal Naive": calculate_metrics(
            actual,
            results["seasonal_naive_kw"],
        ),

        engine.model_name: calculate_metrics(
            actual,
            results["model_kw"],
        ),
    }

    # Measure performance at different forecast horizons
    horizon_metrics = {}

    for hours in [1, 6, 12, 24]:
        subset = results[
            results["horizon_step"] <= hours * 4
        ]

        horizon_metrics[f"{hours}h"] = (
            calculate_metrics(
                subset["actual_kw"],
                subset["model_kw"],
            )
        )

    seasonal_rmse = metrics[
        "Seasonal Naive"
    ]["rmse"]

    model_rmse = metrics[
        engine.model_name
    ]["rmse"]

    improvement = (
        (seasonal_rmse - model_rmse)
        / seasonal_rmse * 100
        if seasonal_rmse > 0
        else None
    )

    report = {
        "experiment": "recursive_day_ahead_forecasting",
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "model": engine.model_name,
        "forecast_horizon_hours": 24,
        "sampling_interval_minutes": 15,
        "forecast_steps": FORECAST_STEPS,
        "evaluation_strategy": (
            "non_overlapping_24_hour_backtesting"
        ),
        "test_windows": window_number,
        "evaluated_predictions": len(results),
        "test_start": test_start.isoformat(),
        "models": metrics,
        "horizon_metrics": horizon_metrics,
        "rmse_improvement_over_seasonal_naive_pct": (
            round(improvement, 2)
            if improvement is not None
            else None
        ),
    }

    with open(
        METRICS_DIR / "day_ahead_metrics.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(report, file, indent=2)

    results.to_csv(
        PREDICTIONS_DIR / "day_ahead_backtest.csv",
        index=False,
    )

    create_backtest_chart(
        results,
        engine.model_name,
    )

    print("\n24-HOUR FORECAST RESULTS")
    print(json.dumps(report, indent=2))

    print("\nEvaluation completed successfully.")


if __name__ == "__main__":
    main()
