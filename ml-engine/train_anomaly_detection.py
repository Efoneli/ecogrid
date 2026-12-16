
import json
import time

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import IsolationForest

from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    average_precision_score,
    roc_auc_score,
)

from anomaly_config import (
    ANOMALY_DATASET,
    ANOMALY_MODEL_PATH,
    ANOMALY_METRICS_PATH,
    ANOMALY_PREDICTIONS_PATH,
    FEATURE_COLUMNS,
    ZSCORE_FEATURES,
    TARGET_COLUMN,
    ISOLATION_FOREST_PARAMS,
    THRESHOLD_QUANTILES,
)


def calculate_metrics(
    labels,
    predictions,
    scores,
):
    tn, fp, fn, tp = confusion_matrix(
        labels,
        predictions,
        labels=[0, 1],
    ).ravel()

    return {
        "precision": round(
            precision_score(
                labels,
                predictions,
                zero_division=0,
            ),
            6,
        ),
        "recall": round(
            recall_score(
                labels,
                predictions,
                zero_division=0,
            ),
            6,
        ),
        "f1": round(
            f1_score(
                labels,
                predictions,
                zero_division=0,
            ),
            6,
        ),
        "false_positive_rate": round(
            fp / max(fp + tn, 1),
            6,
        ),
        "average_precision": (
            round(
                average_precision_score(
                    labels,
                    scores,
                ),
                6,
            )
            if len(np.unique(labels)) == 2
            else None
        ),
        "roc_auc": (
            round(
                roc_auc_score(labels, scores),
                6,
            )
            if len(np.unique(labels)) == 2
            else None
        ),
        "confusion_matrix": {
            "true_negative": int(tn),
            "false_positive": int(fp),
            "false_negative": int(fn),
            "true_positive": int(tp),
        },
        "detected_anomalies": int(
            predictions.sum()
        ),
    }


def select_threshold(
    training_scores,
    validation_scores,
    validation_labels,
):
    results = []

    for quantile in THRESHOLD_QUANTILES:
        threshold = float(
            np.quantile(
                training_scores,
                quantile,
            )
        )

        predictions = (
            validation_scores >= threshold
        ).astype(int)

        f1 = f1_score(
            validation_labels,
            predictions,
            zero_division=0,
        )

        results.append({
            "quantile": quantile,
            "threshold": threshold,
            "validation_f1": float(f1),
        })

    best = max(
        results,
        key=lambda result: (
            result["validation_f1"],
            result["quantile"],
        ),
    )

    return best, results


def zscore_detector(df):
    return (
        df[ZSCORE_FEATURES]
        .abs()
        .max(axis=1)
        .to_numpy()
    )


def isolation_scores(model, df):
    # Higher values indicate more unusual readings.
    return -model.score_samples(
        df[FEATURE_COLUMNS]
    )


def main():
    print("=" * 60)
    print("ECOGRID ANOMALY DETECTION TRAINING")
    print("=" * 60)

    df = pd.read_csv(ANOMALY_DATASET)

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

    if len(np.unique(y_validation)) < 2:
        raise ValueError(
            "Validation requires both anomaly "
            "and normal observations"
        )

    print(f"Training samples: {len(train):,}")
    print(
        f"Validation samples: {len(validation):,}"
    )
    print(f"Test samples: {len(test):,}")

    # Statistical benchmark
    print("\nEvaluating Z-score detector...")

    z_train = zscore_detector(train)
    z_validation = zscore_detector(validation)
    z_test = zscore_detector(test)

    z_best, z_search = select_threshold(
        z_train,
        z_validation,
        y_validation,
    )

    z_validation_predictions = (
        z_validation >= z_best["threshold"]
    ).astype(int)

    z_test_predictions = (
        z_test >= z_best["threshold"]
    ).astype(int)

    # Isolation Forest
    print("\nTraining Isolation Forest...")

    model = IsolationForest(
        **ISOLATION_FOREST_PARAMS
    )

    start = time.perf_counter()

    # Ground-truth labels are not used here.
    model.fit(train[FEATURE_COLUMNS])

    training_time = (
        time.perf_counter() - start
    )

    print(
        f"Training completed in "
        f"{training_time:.2f} seconds"
    )

    if_train = isolation_scores(
        model, train
    )

    if_validation = isolation_scores(
        model, validation
    )

    if_test = isolation_scores(
        model, test
    )

    if_best, if_search = select_threshold(
        if_train,
        if_validation,
        y_validation,
    )

    if_validation_predictions = (
        if_validation >= if_best["threshold"]
    ).astype(int)

    if_test_predictions = (
        if_test >= if_best["threshold"]
    ).astype(int)

    # Evaluate both models on identical observations.
    models = {
        "Z-score": {
            "threshold": z_best["threshold"],
            "threshold_quantile": (
                z_best["quantile"]
            ),
            "validation": calculate_metrics(
                y_validation,
                z_validation_predictions,
                z_validation,
            ),
            "test": calculate_metrics(
                y_test,
                z_test_predictions,
                z_test,
            ),
            "training_time_seconds": 0,
            "threshold_search": z_search,
        },
        "Isolation Forest": {
            "threshold": if_best["threshold"],
            "threshold_quantile": (
                if_best["quantile"]
            ),
            "validation": calculate_metrics(
                y_validation,
                if_validation_predictions,
                if_validation,
            ),
            "test": calculate_metrics(
                y_test,
                if_test_predictions,
                if_test,
            ),
            "training_time_seconds": round(
                training_time,
                4,
            ),
            "threshold_search": if_search,
        },
    }

    # Select the model using validation results,
    # never using held-out test performance.
    selected_model = max(
        models,
        key=lambda name: models[name][
            "validation"
        ]["f1"],
    )

    metrics = {
        "experiment": "smart_meter_anomaly_detection",
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "learning_method": "unsupervised",
        "threshold_calibration": (
            "labelled_validation_f1"
        ),
        "selection_metric": "validation_f1",
        "feature_count": len(FEATURE_COLUMNS),
        "features": FEATURE_COLUMNS,
        "dataset": {
            "training": len(train),
            "validation": len(validation),
            "testing": len(test),
            "test_anomalies": int(y_test.sum()),
        },
        "models": models,
        "selected_model": selected_model,
    }

    # Save the fitted model and calibrated thresholds.
    joblib.dump(
        {
            "model": model,
            "feature_columns": FEATURE_COLUMNS,
            "zscore_features": ZSCORE_FEATURES,
            "isolation_forest_threshold": (
                if_best["threshold"]
            ),
            "zscore_threshold": (
                z_best["threshold"]
            ),
            "selected_model": selected_model,
        },
        ANOMALY_MODEL_PATH,
    )

    # Preserve predictions from the held-out test set.
    test["zscore_score"] = z_test

    test["zscore_prediction"] = (
        z_test_predictions
    )

    test["isolation_forest_score"] = if_test

    test["isolation_forest_prediction"] = (
        if_test_predictions
    )

    if selected_model == "Isolation Forest":
        test["anomaly_score"] = if_test
        test["predicted_anomaly"] = (
            if_test_predictions
        )
    else:
        test["anomaly_score"] = z_test
        test["predicted_anomaly"] = (
            z_test_predictions
        )

    test["detection_method"] = selected_model

    test.to_csv(
        ANOMALY_PREDICTIONS_PATH,
        index=False,
    )

    with open(
        ANOMALY_METRICS_PATH,
        "w",
    ) as file:
        json.dump(metrics, file, indent=2)

    print("\nMODEL PERFORMANCE")

    for name, result in models.items():
        print(f"\n{name}")
        print(
            json.dumps(
                result["test"],
                indent=2,
            )
        )

    print(
        f"\nSelected model: {selected_model}"
    )

    print("\nSaved model:")
    print(ANOMALY_MODEL_PATH)

    print("\nTraining completed successfully.")


if __name__ == "__main__":
    main()
