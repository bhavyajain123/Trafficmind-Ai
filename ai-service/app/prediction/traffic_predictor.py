from pathlib import Path

import joblib
import pandas as pd

from app.prediction.feature_engineering import FEATURE_COLUMNS


class TrafficPredictor:
    def __init__(self, model_path="models/traffic_model.joblib"):
        self.model_path = Path(model_path)
        self.model = None
        if self.model_path.exists():
            try:
                self.model = joblib.load(self.model_path)
            except Exception as exc:  # e.g. saved with another sklearn version
                import logging

                logging.getLogger(__name__).warning(
                    "Could not load %s (%s). Retrain the forecasting model.",
                    self.model_path,
                    exc,
                )
                self.model = None

    def train(self, dataframe):
        from sklearn.ensemble import RandomForestRegressor
        from sklearn.impute import SimpleImputer
        from sklearn.pipeline import make_pipeline

        if "target_vehicle_count" not in dataframe:
            raise ValueError("target_vehicle_count column is required")
        if len(dataframe) < 20:
            raise ValueError("At least 20 training samples are required")
        missing = set(FEATURE_COLUMNS) - set(dataframe.columns)
        if missing:
            raise ValueError(f"Missing features: {sorted(missing)}")
        X = dataframe[FEATURE_COLUMNS]
        y = pd.to_numeric(dataframe["target_vehicle_count"], errors="coerce")
        if y.isna().any() or (y < 0).any():
            raise ValueError("Invalid training targets")
        self.model = make_pipeline(
            SimpleImputer(strategy="median"),
            RandomForestRegressor(
                n_estimators=200, max_depth=12, random_state=42, n_jobs=-1
            ),
        )
        self.model.fit(X, y)
        self.model_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.model, self.model_path)
        return {
            "status": "trained",
            "samples": len(dataframe),
            "model": "RandomForestRegressor",
        }


    def predict(self, features):
        import math

        if self.model is None:
            raise RuntimeError("Traffic prediction model is not trained")

        missing = set(FEATURE_COLUMNS) - set(features)
        if missing:
            raise ValueError(f"Missing features: {sorted(missing)}")

        row = {}

        for column in FEATURE_COLUMNS:
            value = features[column]

            if value is None:
                row[column] = float("nan")
            else:
                numeric_value = float(value)

                if not math.isfinite(numeric_value):
                    raise ValueError(f"Invalid feature value: {column}")

                row[column] = numeric_value

        values = pd.DataFrame([row], columns=FEATURE_COLUMNS)

        prediction = float(self.model.predict(values)[0])

        return {
            "predicted_vehicle_count": max(0, round(prediction)),
            "model": "RandomForestRegressor",
            "missing_features_imputed": [
                column for column in FEATURE_COLUMNS
                if math.isnan(row[column])
            ]
        }
