
import json
from datetime import datetime, timezone

import joblib
import numpy as np
import pandas as pd

from anomaly_config import (
    METRICS_DIR,
    MODELS_DIR,
    PREDICTIONS_DIR,
)

from train_contextual_anomalies import (
    prepare_contextual_features,
)

from evaluate_anomalies import (
    plot_daily_anomalies,
    plot_anomaly_types,
)

FINAL_METRICS_PATH = (
    METRICS_DIR / "final_anomaly_metrics.json"
)

FINAL_SUMMARY_PATH = (
    METRICS_DIR / "final_anomaly_summary.json"
)

FINAL_DETECTIONS_PATH = (
    PREDICTIONS_DIR / "final_detected_anomalies.csv"
)

FEATURE_LABELS = {
    "voltage_deviation":
        "Voltage deviation",

    "power_factor_deviation":
        "Power factor deviation",

    "current_device_zscore":
        "Unusual current",

    "power_device_zscore":
        "Unusual active power",

    "demand_device_zscore":
        "Unusual energy demand",

    "temperature_device_zscore":
        "Temperature deviation",

    "demand_change_zscore":
        "Sudden demand change",

    "power_change_zscore":
        "Sudden power change",

    "daily_demand_deviation":
        "Daily demand deviation",

    "weekly_demand_deviation":
        "Weekly demand deviation",

    "daily_power_deviation":
        "Daily power deviation",

    "weekly_power_deviation":
        "Weekly power deviation",

    "rolling_demand_deviation":
        "Unexpected recent demand change",
}

def load_metrics():
    with open(
        METRICS_DIR / "anomaly_metrics.json"
    ) as file:
        original = json.load(file)

    with open(
        METRICS_DIR /
        "contextual_anomaly_metrics.json"
    ) as file:
        contextual = json.load(file)

    models = {
        **original["models"],
        **contextual["models"],
    }

    selected = max(
        models,
        key=lambda name: models[name][
            "validation"
        ]["f1"],
    )

    return original, contextual, models, selected

def main():
    print("=" * 60)
    print("ECOGRID FINAL ANOMALY EXPORT")
    print("=" * 60)

    original, contextual, models, selected = (
        load_metrics()
    )

    print(f"Selected detector: {selected}")

    if selected != "Contextual Isolation Forest":
        raise ValueError(
            "Unexpected selected model. "
            "Review the final export configuration."
        )

    df, _ = prepare_contextual_features()

    bundle = joblib.load(
        MODELS_DIR /
        "contextual_isolation_forest.joblib"
    )

    features = bundle["feature_columns"]

    threshold = float(
        bundle["isolation_forest_threshold"]
    )

    if not np.isclose(
        threshold,
        models[selected]["threshold"],
    ):
        raise ValueError(
            "Model and metrics thresholds differ"
        )

    print(
        f"Scoring {len(df):,} contextual readings..."
    )

    scores = -bundle["model"].score_samples(
        df[features]
    )

    df["anomaly_score"] = scores

    df["predicted_anomaly"] = (
        scores >= threshold
    ).astype(int)

    # Verify consistency with the recorded
    # held-out evaluation.
    test = df[df["split"] == "test"]

    actual_test_detections = int(
        test["predicted_anomaly"].sum()
    )

    expected_test_detections = (
        models[selected]["test"][
            "detected_anomalies"
        ]
    )

    if (
        actual_test_detections
        != expected_test_detections
    ):
        raise ValueError(
            "Test detection count does not "
            "match saved evaluation metrics"
        )

    detected = df[
        df["predicted_anomaly"] == 1
    ].copy()

    # Descriptive categories based on the
    # largest standardised deviation.
    dominant_features = (
        detected[list(FEATURE_LABELS)]
        .abs()
        .idxmax(axis=1)
    )

    detected["anomaly_type"] = (
        dominant_features.map(FEATURE_LABELS)
    )

    # Calibrate relative severity using only
    # detected training observations.
    training_detected_scores = df.loc[
        (df["split"] == "train")
        & (df["anomaly_score"] >= threshold),
        "anomaly_score",
    ]

    if training_detected_scores.empty:
        raise ValueError(
            "No training detections available"
        )

    medium_cutoff = float(
        training_detected_scores.quantile(0.50)
    )

    high_cutoff = float(
        training_detected_scores.quantile(0.85)
    )

    detected["severity"] = np.select(
        [
            detected["anomaly_score"]
            >= high_cutoff,

            detected["anomaly_score"]
            >= medium_cutoff,
        ],
        [
            "high",
            "medium",
        ],
        default="low",
    )

    detected["detection_method"] = selected

    detected["description"] = (
        detected["anomaly_type"]
        + " detected in simulated smart meter "
        + detected["device_id"]
    )

    columns = [
        "timestamp",
        "device_id",
        "building_id",
        "building_type",
        "split",
        "anomaly_type",
        "severity",
        "anomaly_score",
        "detection_method",
        "description",
        "voltage_v",
        "current_a",
        "power_factor",
        "active_power_kw",
        "demand_kw",
        "temperature_c",
        "is_anomaly",
    ]

    detected[columns].to_csv(
        FINAL_DETECTIONS_PATH,
        index=False,
    )

    severity_distribution = {
        severity: int(
            (detected["severity"] == severity).sum()
        )
        for severity in [
            "low",
            "medium",
            "high",
        ]
    }

    daily = df.copy()

    daily["date"] = (
        daily["timestamp"]
        .dt.strftime("%Y-%m-%d")
    )

    daily_trends = (
        daily.groupby("date")
        .agg(
            readings=("device_id", "size"),
            injected=("is_anomaly", "sum"),
            detected=("predicted_anomaly", "sum"),
        )
        .reset_index()
        .to_dict(orient="records")
    )

    split_distribution = (
        detected["split"]
        .value_counts()
        .to_dict()
    )

    summary = {
        "data_source": "historical_simulation",
        "synthetic_data": True,

        "generated_at": datetime.now(
            timezone.utc
        ).isoformat(),

        "selected_model": selected,

        "original_dataset_readings": 207360,

        "total_readings": len(df),

        "excluded_warmup_readings": (
            207360 - len(df)
        ),

        "analysis_start": (
            df["timestamp"].min().isoformat()
        ),

        "analysis_end": (
            df["timestamp"].max().isoformat()
        ),

        "total_injected_anomalies": int(
            df["is_anomaly"].sum()
        ),

        "total_detected_anomalies": len(detected),

        "detection_rate_pct": round(
            len(detected) / len(df) * 100,
            4,
        ),

        "affected_devices": int(
            detected["device_id"].nunique()
        ),

        "threshold": threshold,

        "severity_thresholds": {
            "low": threshold,
            "medium": medium_cutoff,
            "high": high_cutoff,
        },

        "severity_distribution":
            severity_distribution,

        "anomaly_type_distribution": (
            detected["anomaly_type"]
            .value_counts()
            .to_dict()
        ),

        "building_type_distribution": (
            detected["building_type"]
            .value_counts()
            .to_dict()
        ),

        "split_distribution":
            split_distribution,

        "daily_trends": daily_trends,

        "test_performance":
            models[selected]["test"],

        "validation_performance":
            models[selected]["validation"],

        "limitations": [
            "Synthetic smart meter measurements",
            "First seven days excluded as warmup",
            "Threshold calibrated using validation labels",
            "Previously inspected test period reused",
            "Severity represents relative anomaly scores",
            "Categories are heuristic descriptions",
            "Full-period detections include training data",
            "Not a certified electrical fault detector",
        ],
    }

    original_f1 = models[
        "Isolation Forest"
    ]["test"]["f1"]

    selected_f1 = models[
        selected
    ]["test"]["f1"]

    original_fp = models[
        "Isolation Forest"
    ]["test"]["confusion_matrix"][
        "false_positive"
    ]

    selected_fp = models[
        selected
    ]["test"]["confusion_matrix"][
        "false_positive"
    ]

    final_metrics = {
        "experiment":
            "ecogrid_final_anomaly_detection",

        "synthetic_data": True,

        "exploratory_followup": True,

        "selection_metric":
            "validation_f1",

        "selected_model": selected,

        "feature_count": len(features),

        "features": features,

        "models": models,

        "improvements": {
            "f1_relative_improvement_pct": round(
                (
                    (selected_f1 - original_f1)
                    / original_f1
                ) * 100,
                2,
            ),

            "false_alarm_reduction_pct": round(
                (
                    (original_fp - selected_fp)
                    / original_fp
                ) * 100,
                2,
            ),
        },
    }

    with open(
        FINAL_SUMMARY_PATH,
        "w",
    ) as file:
        json.dump(summary, file, indent=2)

    with open(
        FINAL_METRICS_PATH,
        "w",
    ) as file:
        json.dump(final_metrics, file, indent=2)

    # Preserve the original research figures.
    # Final contextual charts will be generated
    # separately during research documentation.

    print("\nFINAL EXPORT SUMMARY")

    print(json.dumps({
        key: value
        for key, value in summary.items()
        if key != "daily_trends"
    }, indent=2))

    print("\nFiles generated:")

    print(FINAL_DETECTIONS_PATH)
    print(FINAL_SUMMARY_PATH)
    print(FINAL_METRICS_PATH)

    print("\nFinal export completed successfully.")

if __name__ == "__main__":
    main()