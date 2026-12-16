
import json

import joblib
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from sklearn.metrics import (
    ConfusionMatrixDisplay,
    precision_recall_curve,
)

from anomaly_config import (
    ANOMALY_DATASET,
    ANOMALY_MODEL_PATH,
    ANOMALY_METRICS_PATH,
    ANOMALY_PREDICTIONS_PATH,
    ANOMALY_SUMMARY_PATH,
    DETECTED_ANOMALIES_PATH,
    FIGURES_DIR,
    FEATURE_COLUMNS,
    ZSCORE_FEATURES,
)

plt.rcParams.update({
    "font.size": 10,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "figure.facecolor": "white",
})

GREEN = "#059669"
BLUE = "#2563eb"
RED = "#dc2626"
AMBER = "#d97706"


def save_figure(fig, filename):
    fig.tight_layout()

    path = FIGURES_DIR / filename

    fig.savefig(
        path,
        dpi=200,
        bbox_inches="tight",
    )

    plt.close(fig)

    print(f"Saved: {filename}")


def plot_model_comparison(metrics):
    names = list(metrics["models"])

    x = np.arange(len(names))
    width = 0.23

    fig, ax = plt.subplots(
        figsize=(9, 5)
    )

    for index, (metric, color) in enumerate([
        ("precision", BLUE),
        ("recall", AMBER),
        ("f1", GREEN),
    ]):
        values = [
            metrics["models"][name]["test"][metric]
            for name in names
        ]

        bars = ax.bar(
            x + (index - 1) * width,
            values,
            width,
            label=metric.upper(),
            color=color,
        )

        ax.bar_label(
            bars,
            fmt="%.3f",
            padding=3,
        )

    ax.set_xticks(x)
    ax.set_xticklabels(names)

    ax.set_ylim(0, 1.12)

    ax.set_ylabel("Score")

    ax.set_title(
        "Anomaly Detection Model Comparison"
    )

    ax.legend()

    save_figure(
        fig,
        "17_anomaly_model_comparison.png",
    )


def plot_confusion_matrices(metrics):
    names = list(metrics["models"])

    fig, axes = plt.subplots(
        1,
        len(names),
        figsize=(11, 4.5),
    )

    for ax, name in zip(axes, names):
        cm = metrics["models"][name][
            "test"
        ]["confusion_matrix"]

        matrix = [
            [
                cm["true_negative"],
                cm["false_positive"],
            ],
            [
                cm["false_negative"],
                cm["true_positive"],
            ],
        ]

        display = ConfusionMatrixDisplay(
            confusion_matrix=np.array(matrix),
            display_labels=[
                "Normal",
                "Anomaly",
            ],
        )

        display.plot(
            ax=ax,
            cmap="Greens",
            colorbar=False,
            values_format="d",
        )

        ax.set_title(name)

    save_figure(
        fig,
        "18_anomaly_confusion_matrices.png",
    )


def plot_precision_recall(test):
    fig, ax = plt.subplots(
        figsize=(8, 5)
    )

    for name, column, color in [
        (
            "Z-score",
            "zscore_score",
            BLUE,
        ),
        (
            "Isolation Forest",
            "isolation_forest_score",
            GREEN,
        ),
    ]:
        precision, recall, _ = (
            precision_recall_curve(
                test["is_anomaly"],
                test[column],
            )
        )

        ax.plot(
            recall,
            precision,
            label=name,
            color=color,
            linewidth=2,
        )

    prevalence = test["is_anomaly"].mean()

    ax.axhline(
        prevalence,
        color="gray",
        linestyle="--",
        label="Class prevalence",
    )

    ax.set_xlabel("Recall")
    ax.set_ylabel("Precision")

    ax.set_title(
        "Anomaly Detection Precision-Recall Curves"
    )

    ax.legend()

    save_figure(
        fig,
        "19_anomaly_precision_recall.png",
    )


def plot_score_distribution(test, metrics):
    selected = metrics["selected_model"]

    normal = test[
        test["is_anomaly"] == 0
    ]["anomaly_score"]

    anomalies = test[
        test["is_anomaly"] == 1
    ]["anomaly_score"]

    fig, ax = plt.subplots(
        figsize=(9, 5)
    )

    bins = np.histogram_bin_edges(
        test["anomaly_score"],
        bins=50,
    )

    ax.hist(
        normal,
        bins=bins,
        density=True,
        alpha=0.6,
        color=GREEN,
        label="Normal readings",
    )

    if len(anomalies):
        ax.hist(
            anomalies,
            bins=bins,
            density=True,
            alpha=0.6,
            color=RED,
            label="Injected anomalies",
        )

    ax.axvline(
        metrics["models"][selected]["threshold"],
        color=AMBER,
        linestyle="--",
        label="Detection threshold",
    )

    ax.set_xlabel("Anomaly score")
    ax.set_ylabel("Density")

    ax.set_title(
        f"{selected}: Anomaly Score Distribution"
    )

    ax.legend()

    save_figure(
        fig,
        "20_anomaly_score_distribution.png",
    )


def classify_anomaly(row):
    # Descriptive heuristic based on the largest
    # standardised electrical deviation.
    values = {
        "voltage_deviation": "Voltage deviation",
        "power_factor_deviation": "Power factor deviation",
        "current_device_zscore": "Unusual current",
        "power_device_zscore": "Unusual active power",
        "demand_device_zscore": "Unusual energy demand",
        "temperature_device_zscore": "Temperature deviation",
        "demand_change_zscore": "Sudden demand change",
        "power_change_zscore": "Sudden power change",
    }

    dominant = max(
        values,
        key=lambda feature: abs(row[feature]),
    )

    return values[dominant]


def generate_detected_anomalies(metrics):
    df = pd.read_csv(ANOMALY_DATASET)

    bundle = joblib.load(
        ANOMALY_MODEL_PATH
    )

    selected = metrics["selected_model"]

    if selected == "Isolation Forest":
        scores = -bundle["model"].score_samples(
            df[FEATURE_COLUMNS]
        )

        threshold = bundle[
            "isolation_forest_threshold"
        ]

    else:
        scores = (
            df[ZSCORE_FEATURES]
            .abs()
            .max(axis=1)
            .to_numpy()
        )

        threshold = bundle[
            "zscore_threshold"
        ]

    df["anomaly_score"] = scores

    df["predicted_anomaly"] = (
        scores >= threshold
    ).astype(int)

    detected = df[
        df["predicted_anomaly"] == 1
    ].copy()

    detected["anomaly_type"] = detected.apply(
        classify_anomaly,
        axis=1,
    )

    # Severity is a relative score-based ranking,
    # not a certified electrical safety assessment.
    training_detected_scores = df.loc[
        (df["split"] == "train")
        & (df["anomaly_score"] >= threshold),
        "anomaly_score",
    ]

    if training_detected_scores.empty:
        raise ValueError(
            "No training detections available "
            "for severity calibration"
        )

    medium_cutoff = float(
        training_detected_scores.quantile(0.50)
    )
    high_cutoff = float(
        training_detected_scores.quantile(0.85)
    )

    detected["severity"] = np.select(
        [
            detected["anomaly_score"] >= high_cutoff,
            detected["anomaly_score"] >= medium_cutoff,
        ],
        ["high", "medium"],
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
        DETECTED_ANOMALIES_PATH,
        index=False,
    )

    return df, detected


def plot_daily_anomalies(df):
    data = df.copy()

    data["date"] = (
        pd.to_datetime(
            data["timestamp"],
            utc=True,
        )
        .dt.tz_convert("Africa/Lagos")
        .dt.date
    )

    daily = (
        data.groupby("date")
        .agg(
            injected=("is_anomaly", "sum"),
            detected=("predicted_anomaly", "sum"),
        )
    )

    fig, ax = plt.subplots(
        figsize=(12, 5)
    )

    ax.plot(
        daily.index,
        daily["injected"],
        label="Injected anomalies",
        color=BLUE,
        linewidth=1.5,
    )

    ax.plot(
        daily.index,
        daily["detected"],
        label="Detected anomalies",
        color=GREEN,
        linewidth=1.5,
    )

    ax.set_title(
        "Daily Anomaly Distribution"
    )

    ax.set_ylabel("Anomaly count")

    ax.legend()

    fig.autofmt_xdate()

    save_figure(
        fig,
        "21_daily_detected_anomalies.png",
    )


def plot_anomaly_types(detected):
    counts = (
        detected["anomaly_type"]
        .value_counts()
        .sort_values()
    )

    fig, ax = plt.subplots(
        figsize=(9, 5)
    )

    if len(counts):
        counts.plot.barh(
            ax=ax,
            color=GREEN,
        )

        ax.bar_label(
            ax.containers[0],
            padding=3,
        )

    ax.set_title(
        "Detected Anomalies by Dominant Deviation"
    )

    ax.set_xlabel("Detected readings")

    save_figure(
        fig,
        "22_detected_anomaly_types.png",
    )


def main():
    print("=" * 60)
    print("ECOGRID ANOMALY RESEARCH EVALUATION")
    print("=" * 60)

    with open(ANOMALY_METRICS_PATH) as file:
        metrics = json.load(file)

    test = pd.read_csv(
        ANOMALY_PREDICTIONS_PATH
    )

    plot_model_comparison(metrics)

    plot_confusion_matrices(metrics)

    plot_precision_recall(test)

    plot_score_distribution(test, metrics)

    df, detected = generate_detected_anomalies(
        metrics
    )

    plot_daily_anomalies(df)

    plot_anomaly_types(detected)

    selected = metrics["selected_model"]

    summary = {
        "data_source": "historical_simulation",
        "synthetic_data": True,
        "selected_model": selected,
        "total_readings": len(df),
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
        "severity_distribution": (
            detected["severity"]
            .value_counts()
            .to_dict()
        ),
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
        "test_performance": (
            metrics["models"][selected]["test"]
        ),
        "limitations": [
            "Synthetic smart meter measurements",
            "Threshold calibrated using validation labels",
            "Anomaly categories are heuristic descriptions",
            "Severity is relative to model scores",
            "Full-period detections include training data",
            "Performance metrics use held-out test data only",
        ],
    }

    with open(
        ANOMALY_SUMMARY_PATH,
        "w",
    ) as file:
        json.dump(summary, file, indent=2)

    print("\nANOMALY DETECTION SUMMARY")

    print(json.dumps(summary, indent=2))

    print("\nDetected anomalies exported:")
    print(DETECTED_ANOMALIES_PATH)

    print("\nEvaluation completed successfully.")


if __name__ == "__main__":
    main()
