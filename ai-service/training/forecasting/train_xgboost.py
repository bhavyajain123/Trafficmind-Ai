import argparse
import os
import joblib
import pandas as pd

from xgboost import XGBRegressor


def train_xgboost(
    data_path,
    target_column="traffic_count",
    epochs=200
):

    data = pd.read_csv(data_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    data = data.dropna()

    X = data.drop(columns=[target_column])
    y = data[target_column]

    model = XGBRegressor(
        n_estimators=epochs,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        objective="reg:squarederror",
        random_state=42
    )

    model.fit(X, y)

    output_path = "ml/artifacts/xgboost_model.joblib"

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    joblib.dump(model, output_path)

    print("XGBoost training completed")
    print("Model saved:", output_path)

    return model


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data",
        default="data/splits/train.csv"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    parser.add_argument(
        "--estimators",
        type=int,
        default=200
    )

    args = parser.parse_args()

    train_xgboost(
        args.data,
        args.target,
        args.estimators
    )