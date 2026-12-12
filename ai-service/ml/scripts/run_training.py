import argparse
import os
import yaml
import joblib
import pandas as pd

from xgboost import XGBRegressor
from sklearn.ensemble import RandomForestRegressor


def load_config(config_path):

    with open(config_path, "r") as file:
        return yaml.safe_load(file)


def create_model(model_name, config):

    if model_name == "xgboost":

        return XGBRegressor(
            **config["parameters"]
        )

    elif model_name == "random_forest":

        return RandomForestRegressor(
            n_estimators=200,
            max_depth=10,
            random_state=42
        )

    else:
        raise ValueError(
            f"Unsupported model: {model_name}"
        )


def train_model(
    model_name,
    config_path,
    train_path,
    target_column
):

    config = load_config(config_path)

    data = pd.read_csv(train_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    X = data.drop(columns=[target_column])
    y = data[target_column]

    model = create_model(
        model_name,
        config
    )

    model.fit(X, y)

    output_path = config.get(
        "output",
        {}
    ).get(
        "model_path",
        f"ml/artifacts/{model_name}.joblib"
    )

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    joblib.dump(model, output_path)

    print(f"Model saved: {output_path}")

    return model


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        choices=["xgboost", "random_forest"],
        default="xgboost"
    )

    parser.add_argument(
        "--config",
        default="ml/configs/xgboost.yaml"
    )

    parser.add_argument(
        "--data",
        default="data/splits/train.csv"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    args = parser.parse_args()

    train_model(
        args.model,
        args.config,
        args.data,
        args.target
    )