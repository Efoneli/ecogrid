
import json
import time

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest

from anomaly_config import (
    ANOMALY_DATASET,
    FEATURE_COLUMNS,
    ZSCORE_FEATURES,
    TARGET_COLUMN,
    ISOLATION_FOREST_PARAMS,
    METRICS_DIR,
    MODELS_DIR,
    PREDICTIONS_DIR,
)

from train_anomaly_detection import (
    calculate_metrics,
    select_threshold,
)

CONTEXTUAL_FEATURES = [
    "daily_demand_deviation",
    "weekly_demand_deviation",
    "daily_power_deviation",
    "weekly_power_deviation",
    "rolling_demand_deviation",
]

ALL_FEATURES = [
    *FEATURE_COLUMNS,
    *CONTEXTUAL_FEATURES,
]

CONTEXTUAL_ZSCORE_FEATURES = [
    *ZSCORE_FEATURES,
    *CONTEXTUAL_FEATURES,
]


def normalise_feature(df, source, output):
    training = df[
        df["split"] == "train"
    ]

    stats = (
        training.groupby("device_id")[source]
        .agg(["mean", "std"])
    )

    mean = df["device_id"].map(
        stats["mean"]
    )

    std = (
        df["device_id"]
        .map(stats["std"])
        .fillna(1.0)
        .clip(lower=1e-6)
    )

    df[output] = (
        df[source] - mean
    ) / std

    return df, stats


def prepare_contextual_features():
    df = pd.read_csv(ANOMALY_DATASET)

    df["timestamp"] = (
        pd.to_datetime(
            df["timestamp"],
            utc=True,
        )
        .dt.tz_convert("Africa/Lagos")
    )

    df = df.sort_values(
        ["device_id", "timestamp"]
    ).reset_index(drop=True)

    grouped = df.groupby("device_id")

    # Ensure row-based lags correspond to
    # the intended 15-minute intervals.
    intervals = grouped["timestamp"].diff()

    if not intervals.dropna().eq(
        pd.Timedelta(minutes=15)
    ).all():
        raise ValueError(
            "Irregular device sampling intervals"
        )

    # Compare with the same time yesterday.
    df["daily_demand_raw"] = (
        df["demand_kw"]
        - grouped["demand_kw"].shift(96)
    )

    # Compare with the same time last week.
    df["weekly_demand_raw"] = (
        df["demand_kw"]
        - grouped["demand_kw"].shift(672)
    )

    df["daily_power_raw"] = (
        df["active_power_kw"]
        - grouped["active_power_kw"].shift(96)
    )

    df["weekly_power_raw"] = (
        df["active_power_kw"]
        - grouped["active_power_kw"].shift(672)
    )

    # Previous hour, excluding current reading.
    rolling_mean = grouped[
        "demand_kw"
    ].transform(
        lambda series: (
            series.shift(1)
            .rolling(4, min_periods=4)
            .mean()
        )
    )

    df["rolling_demand_raw"] = (
        df["demand_kw"] - rolling_mean
    )

    mappings = {
        "daily_demand_raw":
            "daily_demand_deviation",

        "weekly_demand_raw":
            "weekly_demand_deviation",

        "daily_power_raw":
            "daily_power_deviation",

        "weekly_power_raw":
            "weekly_power_deviation",

        "rolling_demand_raw":
            "rolling_demand_deviation",
    }

    # The first seven days do not have
    # sufficient weekly historical context.
    df = df.dropna(
        subset=list(mappings)
    ).copy()

    normalisation_stats = {}

    for source, output in mappings.items():
        df, stats = normalise_feature(
            df,
            source,
            output,
        )

        normalisation_stats[output] = stats

    df = df.sort_values(
        ["timestamp", "device_id"]
    ).reset_index(drop=True)

    if not np.isfinite(
        df[ALL_FEATURES].to_numpy()
    ).all():
        raise ValueError(
            "Invalid contextual features"
        )

    return df, normalisation_stats


def evaluate_detector(
    train_scores,
    validation_scores,
    test_scores,
    y_validation,
    y_test,
):
    best, search = select_threshold(
        train_scores,
        validation_scores,
        y_validation,
    )

    threshold = best["threshold"]

    validation_predictions = (
        validation_scores >= threshold
    ).astype(int)

    test_predictions = (
        test_scores >= threshold
    ).astype(int)

    return {
        "threshold": threshold,
        "threshold_quantile": best["quantile"],
        "validation": calculate_metrics(
            y_validation,
            validation_predictions,
            validation_scores,
        ),
        "test": calculate_metrics(
            y_test,
            test_predictions,
            test_scores,
        ),
        "threshold_search": search,
    }


def main():
    print("=" * 60)
    print("ECOGRID CONTEXTUAL ANOMALY DETECTION")
    print("=" * 60)

    df, stats = prepare_contextual_features()

    train = df[
        df["split"] == "train"
    ].copy()

    validation = df[
        df["split"] == "validation"
    ].copy()

    test = df[
        df["split"] == "test"
    ].copy()

    y_validation = validation[
        TARGET_COLUMN
    ].to_numpy()

    y_test = test[
        TARGET_COLUMN
    ].to_numpy()

    print(f"Training: {len(train):,}")
    print(f"Validation: {len(validation):,}")
    print(f"Testing: {len(test):,}")

    print(
        f"Features: {len(ALL_FEATURES)}"
    )

    # Contextual statistical detector.
    def contextual_zscore(data):
        return (
            data[CONTEXTUAL_ZSCORE_FEATURES]
            .abs()
            .max(axis=1)
            .to_numpy()
        )

    z_train = contextual_zscore(train)

    z_validation = contextual_zscore(
        validation
    )

    z_test = contextual_zscore(test)

    z_result = evaluate_detector(
        z_train,
        z_validation,
        z_test,
        y_validation,
        y_test,
    )

    # Contextual Isolation Forest.
    model = IsolationForest(
        **ISOLATION_FOREST_PARAMS
    )

    start = time.perf_counter()

    model.fit(train[ALL_FEATURES])

    training_time = (
        time.perf_counter() - start
    )

    if_train = -model.score_samples(
        train[ALL_FEATURES]
    )

    if_validation = -model.score_samples(
        validation[ALL_FEATURES]
    )

    if_test = -model.score_samples(
        test[ALL_FEATURES]
    )

    if_result = evaluate_detector(
        if_train,
        if_validation,
        if_test,
        y_validation,
        y_test,
    )

    if_result["training_time_seconds"] = (
        round(training_time, 4)
    )

    z_result["training_time_seconds"] = 0

    models = {
        "Contextual Z-score": z_result,
        "Contextual Isolation Forest": if_result,
    }

    selected = max(
        models,
        key=lambda name: models[name][
            "validation"
        ]["f1"],
    )

    report = {
        "experiment":
            "contextual_anomaly_detection",

        "data_source":
            "historical_simulation",

        "synthetic_data": True,

        "exploratory_followup": True,

        "selection_metric":
            "validation_f1",

        "feature_count":
            len(ALL_FEATURES),

        "features": ALL_FEATURES,

        "dataset": {
            "total": len(df),
            "training": len(train),
            "validation": len(validation),
            "testing": len(test),
            "test_anomalies": int(
                y_test.sum()
            ),
        },

        "models": models,

        "selected_model": selected,

        "limitations": [
            "Synthetic measurements",
            "First seven days excluded",
            "Validation labels used for calibration",
            "Previously inspected test period reused",
        ],
    }

    joblib.dump(
        {
            "model": model,
            "feature_columns": ALL_FEATURES,
            "zscore_features":
                CONTEXTUAL_ZSCORE_FEATURES,
            "normalisation_stats": stats,
            "selected_model": selected,
            "isolation_forest_threshold":
                if_result["threshold"],
            "zscore_threshold":
                z_result["threshold"],
        },
        MODELS_DIR /
        "contextual_isolation_forest.joblib",
    )

    test["contextual_zscore_score"] = z_test

    test["contextual_zscore_prediction"] = (
        z_test >= z_result["threshold"]
    ).astype(int)

    test["contextual_isolation_forest_score"] = (
        if_test
    )

    test[
        "contextual_isolation_forest_prediction"
    ] = (
        if_test >= if_result["threshold"]
    ).astype(int)

    test.to_csv(
        PREDICTIONS_DIR /
        "contextual_anomaly_predictions.csv",
        index=False,
    )

    with open(
        METRICS_DIR /
        "contextual_anomaly_metrics.json",
        "w",
    ) as file:
        json.dump(report, file, indent=2)

    print("\nMODEL COMPARISON")

    for name, result in models.items():
        print(f"\n{name}")

        print(
            json.dumps(
                {
                    "validation":
                        result["validation"],
                    "test":
                        result["test"],
                },
                indent=2,
            )
        )

    print(
        f"\nSelected contextual model: "
        f"{selected}"
    )

    print(
        "\nContextual experiment completed."
    )


if __name__ == "__main__":
    main()
