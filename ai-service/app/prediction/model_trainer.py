from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from app.prediction.feature_engineering import FEATURE_COLUMNS
from app.prediction.traffic_predictor import TrafficPredictor


class TrafficModelTrainer:
    def __init__(self, model_path="models/traffic_model.joblib"):
        self.predictor = TrafficPredictor(model_path)

    def train_and_evaluate(self, dataframe):
        if "target_vehicle_count" not in dataframe:
            raise ValueError("target_vehicle_count column is required")
        if len(dataframe) < 30:
            raise ValueError("At least 30 samples are needed")
        missing = set(FEATURE_COLUMNS) - set(dataframe.columns)
        if missing:
            raise ValueError(f"Missing features: {sorted(missing)}")
        split = int(len(dataframe) * 0.8)
        train_data = dataframe.iloc[:split]
        test_data = dataframe.iloc[split:]
        self.predictor.train(train_data)
        predictions = self.predictor.model.predict(test_data[FEATURE_COLUMNS])
        y = test_data["target_vehicle_count"]
        return {
            "mae": float(mean_absolute_error(y, predictions)),
            "rmse": float(mean_squared_error(y, predictions) ** 0.5),
            "r2": float(r2_score(y, predictions)),
            "train_samples": len(train_data),
            "test_samples": len(test_data),
        }
