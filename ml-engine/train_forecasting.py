
import json
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    mean_absolute_percentage_error,
    r2_score,
)

from feature_engineering import FEATURE_COLUMNS, TARGET


ML_DIR = Path(__file__).resolve().parent

DATA_PATH = ML_DIR / "data" / "forecasting_features.csv"

MODELS_DIR = ML_DIR / "models"
METRICS_DIR = ML_DIR / "outputs" / "metrics"
FIGURES_DIR = ML_DIR / "outputs" / "figures"
PREDICTIONS_DIR = ML_DIR / "outputs" / "predictions"

for directory in [
    MODELS_DIR,
    METRICS_DIR,
    FIGURES_DIR,
    PREDICTIONS_DIR,
]:
    directory.mkdir(parents=True, exist_ok=True)

RANDOM_SEED = 42


def calculate_metrics(actual, predicted):
    return {
        "mae": round(
            float(mean_absolute_error(actual, predicted)), 4
        ),
        "rmse": round(
            float(np.sqrt(
                mean_squared_error(actual, predicted)
            )), 4
        ),
        "mape": round(
            float(
                mean_absolute_percentage_error(
                    actual, predicted
                ) * 100
            ), 4
        ),
        "r2": round(
            float(r2_score(actual, predicted)), 4
        ),
    }


def load_data():
    df = pd.read_csv(DATA_PATH)

    df["timestamp"] = pd.to_datetime(
        df["timestamp"],
        utc=True,
    ).dt.tz_convert("Africa/Lagos")

    df = df.sort_values("timestamp").reset_index(drop=True)

    return df


def split_data(df):
    train_end = int(len(df) * 0.70)
    validation_end = train_end + int(len(df) * 0.15)

    train = df.iloc[:train_end].copy()

    validation = df.iloc[
        train_end:validation_end
    ].copy()

    test = df.iloc[validation_end:].copy()

    return train, validation, test


def create_comparison_chart(results):
    names = list(results.keys())

    rmse_values = [
        results[name]["test"]["rmse"]
        for name in names
    ]

    fig, ax = plt.subplots(figsize=(10, 6))

    bars = ax.bar(
        names,
        rmse_values,
        color=["#94a3b8", "#2563eb", "#059669"],
    )

    ax.set_title("EcoGrid Forecasting Model Comparison")
    ax.set_ylabel("Test RMSE (kW)")
    ax.grid(axis="y", alpha=0.2)

    ax.bar_label(bars, fmt="%.2f", padding=4)

    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "11_model_comparison.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)


def create_prediction_chart(predictions):
    sample = predictions.tail(96)

    fig, ax = plt.subplots(figsize=(15, 6))

    ax.plot(
        sample["timestamp"],
        sample["actual_kw"],
        label="Actual demand",
        color="#0f172a",
        linewidth=2,
    )

    ax.plot(
        sample["timestamp"],
        sample["persistence_kw"],
        label="Persistence",
        color="#94a3b8",
        linestyle="--",
    )

    ax.plot(
        sample["timestamp"],
        sample["linear_regression_kw"],
        label="Linear regression",
        color="#2563eb",
        alpha=0.8,
    )

    ax.plot(
        sample["timestamp"],
        sample["random_forest_kw"],
        label="Random forest",
        color="#059669",
        alpha=0.8,
    )

    ax.set_title("Actual vs Predicted Community Demand")
    ax.set_ylabel("Demand (kW)")
    ax.set_xlabel("Time (WAT)")
    ax.legend()
    ax.grid(alpha=0.2)

    fig.autofmt_xdate()
    fig.tight_layout()

    fig.savefig(
        FIGURES_DIR / "12_actual_vs_predicted.png",
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)


def main():
    print("=" * 60)
    print("ECOGRID MACHINE LEARNING ENGINE")
    print("=" * 60)

    df = load_data()

    train, validation, test = split_data(df)

    print(f"Total observations: {len(df):,}")
    print(f"Training: {len(train):,}")
    print(f"Validation: {len(validation):,}")
    print(f"Testing: {len(test):,}")

    X_train = train[FEATURE_COLUMNS]
    y_train = train[TARGET]

    X_val = validation[FEATURE_COLUMNS]
    y_val = validation[TARGET]

    X_test = test[FEATURE_COLUMNS]
    y_test = test[TARGET]

    results = {}
    trained_models = {}

    predictions = pd.DataFrame({
        "timestamp": test["timestamp"].values,
        "actual_kw": y_test.values,
    })

    # Model 1: Persistence baseline
    print("\n[1/3] Evaluating persistence baseline...")

    baseline_val = validation["lag_1"].values
    baseline_test = test["lag_1"].values

    results["Persistence"] = {
        "validation": calculate_metrics(
            y_val, baseline_val
        ),
        "test": calculate_metrics(
            y_test, baseline_test
        ),
        "training_time_seconds": 0,
    }

    predictions["persistence_kw"] = baseline_test

    # Model 2 and Model 3
    models = {
        "Linear Regression": LinearRegression(),

        "Random Forest": RandomForestRegressor(
            n_estimators=200,
            max_depth=15,
            min_samples_leaf=3,
            random_state=RANDOM_SEED,
            n_jobs=-1,
        ),
    }

    for index, (name, model) in enumerate(
        models.items(), start=2
    ):
        print(f"\n[{index}/3] Training {name}...")

        start = time.perf_counter()

        model.fit(X_train, y_train)

        training_time = time.perf_counter() - start

        val_pred = np.maximum(
            model.predict(X_val), 0
        )

        test_pred = np.maximum(
            model.predict(X_test), 0
        )

        results[name] = {
            "validation": calculate_metrics(
                y_val, val_pred
            ),
            "test": calculate_metrics(
                y_test, test_pred
            ),
            "training_time_seconds": round(
                training_time, 4
            ),
        }

        model_key = name.lower().replace(" ", "_")

        predictions[f"{model_key}_kw"] = test_pred

        joblib.dump(
            model,
            MODELS_DIR / f"{model_key}.joblib",
        )

        trained_models[name] = model

        print(f"{name} training completed")
        print(json.dumps(results[name], indent=2))

    # Select model using validation performance
    best_model_name = min(
        results,
        key=lambda name: results[name]["validation"]["rmse"],
    )

    baseline_rmse = results["Persistence"]["test"]["rmse"]
    best_rmse = results[best_model_name]["test"]["rmse"]

    improvement = (
        (baseline_rmse - best_rmse) / baseline_rmse * 100
        if baseline_rmse > 0
        else 0
    )

    # Save the selected forecasting strategy
    joblib.dump(
        {
            "model_name": best_model_name,
            "model": trained_models.get(best_model_name),
            "features": FEATURE_COLUMNS,
            "target": TARGET,
            "sampling_interval_minutes": 15,
            "forecast_strategy": "one_step_ahead",
        },
        MODELS_DIR / "best_forecasting_model.joblib",
    )

    # Random forest feature importance
    forest = trained_models["Random Forest"]

    importance = pd.DataFrame({
        "feature": FEATURE_COLUMNS,
        "importance": forest.feature_importances_,
    }).sort_values(
        "importance",
        ascending=False,
    )

    importance.to_csv(
        METRICS_DIR / "feature_importance.csv",
        index=False,
    )

    # Save prediction results
    predictions.to_csv(
        PREDICTIONS_DIR / "test_predictions.csv",
        index=False,
    )

    report = {
        "experiment": "community_demand_forecasting",
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "target": TARGET,
        "target_unit": "kW",
        "forecast_horizon_minutes": 15,
        "evaluation_strategy": "rolling_one_step_ahead",
        "selection_metric": "validation_rmse",
        "random_seed": RANDOM_SEED,
        "dataset": {
            "total": len(df),
            "training": len(train),
            "validation": len(validation),
            "testing": len(test),
            "feature_count": len(FEATURE_COLUMNS),
        },
        "models": results,
        "best_model": best_model_name,
        "test_rmse_improvement_over_baseline_pct": round(
            improvement, 2
        ),
    }

    with open(
        METRICS_DIR / "forecasting_metrics.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(report, file, indent=2)

    create_comparison_chart(results)
    create_prediction_chart(predictions)

    print("\n" + "=" * 60)
    print("MODEL COMPARISON")
    print("=" * 60)

    comparison = pd.DataFrame({
        name: values["test"]
        for name, values in results.items()
    }).T

    print(comparison.to_string())

    print(f"\nSelected model: {best_model_name}")

    print(
        f"Test RMSE improvement over baseline: "
        f"{improvement:.2f}%"
    )

    print("\nTOP 5 RANDOM FOREST FEATURES")
    print(importance.head(5).to_string(index=False))

    print("\nAll models and evaluation results saved.")
    print("Machine learning training completed successfully.")


if __name__ == "__main__":
    main()
