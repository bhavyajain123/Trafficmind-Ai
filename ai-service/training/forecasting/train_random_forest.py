import argparse
import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestRegressor


def train_random_forest(
    data_path,
    target_column="traffic_count"
):

    data = pd.read_csv(data_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    data = data.dropna()

    X = data.drop(columns=[target_column])
    y = data[target_column]

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X, y)

    output_path = "ml/artifacts/random_forest.joblib"

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    joblib.dump(model, output_path)

    print("Random Forest training completed")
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

    args = parser.parse_args()

    train_random_forest(
        args.data,
        args.target
    )