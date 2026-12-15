
import json
from datetime import datetime, timezone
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


def create_forecast_chart(history, forecast):
    recent = history.tail(96)

    fig, ax = plt.subplots(figsize=(15, 6))

    ax.plot(
        recent.index,
        recent.values,
        label="Historical demand",
        color="#2563eb",
        linewidth=2,
    )

    ax.plot(
        forecast["timestamp"],
        forecast["predicted_demand_kw"],
        label="Predicted demand",
        color="#059669",
        linewidth=2,
        linestyle="--",
    )

    forecast_start = forecast[
        "timestamp"
    ].iloc[0]

    ax.axvline(
        forecast_start,
        color="#64748b",
        linestyle=":",
        label="Forecast begins",
    )

    ax.axvspan(
        forecast_start,
        forecast["timestamp"].iloc[-1],
        color="#059669",
        alpha=0.06,
    )

    ax.set_title(
        "EcoGrid Community Demand: 24-Hour Forecast"
    )

    ax.set_xlabel("Time (WAT)")
    ax.set_ylabel("Electricity demand (kW)")
    ax.legend()
    ax.grid(alpha=0.2)

    fig.autofmt_xdate()
    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "14_future_demand_forecast.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)


def main():
    print("=" * 60)
    print("ECOGRID FUTURE DEMAND FORECAST")
    print("=" * 60)

    engine = ForecastEngine()

    demand = load_historical_demand()

    forecast = engine.forecast(
        demand,
        steps=FORECAST_STEPS,
    )

    forecast["predicted_demand_kwh"] = (
        forecast["predicted_demand_kw"] * 0.25
    )

    peak_index = forecast[
        "predicted_demand_kw"
    ].idxmax()

    minimum_index = forecast[
        "predicted_demand_kw"
    ].idxmin()

    generated_at = datetime.now(
        timezone.utc
    ).isoformat()

    summary = {
        "model": engine.model_name,
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "generated_at": generated_at,
        "forecast_strategy": "recursive_multi_step",
        "forecast_horizon_hours": 24,
        "sampling_interval_minutes": 15,
        "prediction_count": len(forecast),

        "historical_data_end": (
            demand.index[-1].isoformat()
        ),

        "forecast_start": (
            forecast["timestamp"].iloc[0].isoformat()
        ),

        "forecast_end": (
            forecast["timestamp"].iloc[-1].isoformat()
        ),

        "total_predicted_demand_kwh": round(
            float(
                forecast["predicted_demand_kwh"].sum()
            ),
            2,
        ),

        "average_predicted_demand_kw": round(
            float(
                forecast["predicted_demand_kw"].mean()
            ),
            2,
        ),

        "peak_predicted_demand_kw": round(
            float(
                forecast.loc[
                    peak_index,
                    "predicted_demand_kw",
                ]
            ),
            2,
        ),

        "peak_demand_timestamp": (
            forecast.loc[
                peak_index,
                "timestamp",
            ].isoformat()
        ),

        "minimum_predicted_demand_kw": round(
            float(
                forecast.loc[
                    minimum_index,
                    "predicted_demand_kw",
                ]
            ),
            2,
        ),

        "minimum_demand_timestamp": (
            forecast.loc[
                minimum_index,
                "timestamp",
            ].isoformat()
        ),
    }

    historical_records = [
        {
            "timestamp": timestamp.isoformat(),
            "demand_kw": round(float(value), 4),
        }
        for timestamp, value in demand.tail(96).items()
    ]

    forecast_records = [
        {
            "timestamp": row.timestamp.isoformat(),
            "predicted_demand_kw": round(
                float(row.predicted_demand_kw), 4
            ),
            "predicted_demand_kwh": round(
                float(row.predicted_demand_kwh), 4
            ),
        }
        for row in forecast.itertuples(index=False)
    ]

    payload = {
        "summary": summary,
        "historical": historical_records,
        "forecast": forecast_records,
    }

    forecast.to_csv(
        PREDICTIONS_DIR / "future_forecast.csv",
        index=False,
    )

    with open(
        PREDICTIONS_DIR / "future_forecast.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(payload, file, indent=2)

    with open(
        METRICS_DIR / "forecast_summary.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(summary, file, indent=2)

    create_forecast_chart(
        demand,
        forecast,
    )

    print("\nFORECAST SUMMARY")
    print(json.dumps(summary, indent=2))

    print("\nFuture forecast generated successfully.")


if __name__ == "__main__":
    main()
