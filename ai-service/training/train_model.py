
import argparse
from pathlib import Path

import numpy as np
import pandas as pd

from app.prediction.feature_engineering import (
    FeatureEngineer,
    FEATURE_COLUMNS,
)
from app.prediction.model_trainer import TrafficModelTrainer

ROOT = Path(__file__).resolve().parent.parent


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--csv",
        default=str(ROOT / "data" / "traffic_data.csv")
    )
    args = parser.parse_args()

    csv_path = Path(args.csv)
    if not csv_path.is_absolute():
        csv_path = ROOT / csv_path

    if not csv_path.exists():
        raise FileNotFoundError(f"Dataset not found: {csv_path}")

    dataframe = pd.read_csv(csv_path)

    required = {
        "timestamp",
        "vehicle_count",
        "average_speed",
        "occupancy",
        "target_vehicle_count",
    }

    missing = required - set(dataframe.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")

    engineer = FeatureEngineer()
    processed_data = engineer.create_features(dataframe)

    if len(processed_data) < 30:
        raise ValueError("At least 30 usable samples are required.")

    split = int(len(processed_data) * 0.8)
    train_data = processed_data.iloc[:split]
    test_data = processed_data.iloc[split:]

    trainer = TrafficModelTrainer(
        model_path=str(ROOT / "models" / "traffic_model.joblib")
    )

    trainer.predictor.train(train_data)

    y_true = test_data["target_vehicle_count"].to_numpy()
    y_pred = trainer.predictor.model.predict(
        test_data[FEATURE_COLUMNS]
    )

    mae = np.mean(np.abs(y_true - y_pred))
    rmse = np.sqrt(np.mean((y_true - y_pred) ** 2))
    r2 = 1 - (
        np.sum((y_true - y_pred) ** 2)
        / np.sum((y_true - np.mean(y_true)) ** 2)
    )

    within_10_percent = (
        np.abs(y_true - y_pred)
        <= np.maximum(np.abs(y_true) * 0.10, 1)
    )

    accuracy = within_10_percent.mean() * 100

    print("\n========== TRAFFICMIND MODEL RESULTS ==========")
    print("Algorithm       : Random Forest Regressor")
    print(f"Total samples   : {len(processed_data)}")
    print(f"Training samples: {len(train_data)}")
    print(f"Testing samples : {len(test_data)}")
    print(f"MAE             : {mae:.4f}")
    print(f"RMSE            : {rmse:.4f}")
    print(f"R2 Score        : {r2:.4f}")
    print(f"R2 Percentage   : {r2 * 100:.2f}%")
    print(f"Within 10%      : {accuracy:.2f}%")
    print("Model saved     : models/traffic_model.joblib")
    print("================================================")


if __name__ == "__main__":
    main()
