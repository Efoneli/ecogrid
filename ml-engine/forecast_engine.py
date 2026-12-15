
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from feature_engineering import (
    FEATURE_COLUMNS,
    LAGS,
    load_community_data,
)


ML_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    ML_DIR / "models" / "best_forecasting_model.joblib"
)

FORECAST_STEPS = 96
INTERVAL_MINUTES = 15


class ForecastEngine:

    def __init__(self):
        artifact = joblib.load(MODEL_PATH)

        self.model = artifact["model"]
        self.model_name = artifact["model_name"]
        self.features = artifact["features"]

        if self.features != FEATURE_COLUMNS:
            raise ValueError("Model feature mismatch")

    def build_features(self, history, timestamp):
        values = np.asarray(history, dtype=float)

        if len(values) < max(LAGS):
            raise ValueError(
                "At least seven days of history are required"
            )

        hour = timestamp.hour + timestamp.minute / 60
        day = timestamp.dayofweek

        features = {
            "hour": hour,
            "day_of_week": day,
            "is_weekend": int(day >= 5),

            "hour_sin": np.sin(
                2 * np.pi * hour / 24
            ),

            "hour_cos": np.cos(
                2 * np.pi * hour / 24
            ),

            "day_sin": np.sin(
                2 * np.pi * day / 7
            ),

            "day_cos": np.cos(
                2 * np.pi * day / 7
            ),

            "rolling_mean_4": np.mean(
                values[-4:]
            ),

            "rolling_mean_96": np.mean(
                values[-96:]
            ),

            "rolling_std_96": np.std(
                values[-96:],
                ddof=1,
            ),
        }

        for lag in LAGS:
            features[f"lag_{lag}"] = values[-lag]

        return pd.DataFrame(
            [features],
            columns=self.features,
        )

    def predict_next(self, history, timestamp):
        features = self.build_features(
            history,
            timestamp,
        )

        if self.model_name == "Persistence":
            prediction = history[-1]
        else:
            prediction = self.model.predict(features)[0]

        return max(float(prediction), 0.0)

    def forecast(self, history, steps=FORECAST_STEPS):
        history = history.sort_index()

        if len(history) < max(LAGS):
            raise ValueError("Insufficient historical data")

        if not history.index.is_unique:
            raise ValueError("Duplicate timestamps")

        expected_index = pd.date_range(
            start=history.index.min(),
            end=history.index.max(),
            freq="15min",
        )

        if not history.index.equals(expected_index):
            raise ValueError("Irregular historical intervals")

        values = history.astype(float).tolist()

        last_timestamp = history.index[-1]

        future_timestamps = pd.date_range(
            start=last_timestamp + pd.Timedelta(minutes=15),
            periods=steps,
            freq="15min",
        )

        predictions = []

        for timestamp in future_timestamps:
            prediction = self.predict_next(
                values,
                timestamp,
            )

            predictions.append(prediction)

            # Feed prediction back into the model history
            values.append(prediction)

        return pd.DataFrame({
            "timestamp": future_timestamps,
            "predicted_demand_kw": predictions,
        })


def load_historical_demand():
    community = load_community_data()

    return community["demand_kw"]
