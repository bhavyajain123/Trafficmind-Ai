import argparse
import json
import os
import joblib
import pandas as pd

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)


def evaluate_model(
    model_path,
    test_path,
    target_column,
    output_path
):

    model = joblib.load(model_path)

    data = pd.read_csv(test_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    X = data.drop(columns=[target_column])
    y = data[target_column]

    predictions = model.predict(X)

    metrics = {
        "mae": float(
            mean_absolute_error(y, predictions)
        ),

        "rmse": float(
            mean_squared_error(y, predictions) ** 0.5
        ),

        "r2": float(
            r2_score(y, predictions)
        )
    }

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    with open(output_path, "w") as file:
        json.dump(metrics, file, indent=4)

    print("Evaluation results:")
    print(metrics)

    return metrics


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        default="ml/artifacts/xgboost_model.json"
    )

    parser.add_argument(
        "--data",
        default="data/splits/test.csv"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/metrics/evaluation.json"
    )

    args = parser.parse_args()

    evaluate_model(
        args.model,
        args.data,
        args.target,
        args.output
    )