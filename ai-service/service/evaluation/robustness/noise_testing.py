import argparse
import numpy as np
import pandas as pd
import joblib

from sklearn.metrics import mean_absolute_error, mean_squared_error


def add_noise(data, noise_level=0.05):

    noisy_data = data.copy()

    numeric_columns = noisy_data.select_dtypes(
        include=[np.number]
    ).columns

    for column in numeric_columns:

        scale = noisy_data[column].std()

        noise = np.random.normal(
            loc=0,
            scale=noise_level * scale,
            size=len(noisy_data)
        )

        noisy_data[column] += noise

    return noisy_data


def test_noise(
    model_path,
    csv_path,
    target_column="traffic_count",
    noise_level=0.05
):

    data = pd.read_csv(csv_path).dropna()

    X = data.drop(columns=[target_column])
    y = data[target_column]

    model = joblib.load(model_path)

    normal_predictions = model.predict(X)

    noisy_X = add_noise(
        X,
        noise_level
    )

    noisy_predictions = model.predict(noisy_X)

    normal_mae = mean_absolute_error(
        y,
        normal_predictions
    )

    noisy_mae = mean_absolute_error(
        y,
        noisy_predictions
    )

    normal_rmse = np.sqrt(
        mean_squared_error(y, normal_predictions)
    )

    noisy_rmse = np.sqrt(
        mean_squared_error(y, noisy_predictions)
    )

    print("Normal MAE:", normal_mae)
    print("Noisy MAE:", noisy_mae)

    print("Normal RMSE:", normal_rmse)
    print("Noisy RMSE:", noisy_rmse)

    return {
        "normal_mae": float(normal_mae),
        "noisy_mae": float(noisy_mae),
        "normal_rmse": float(normal_rmse),
        "noisy_rmse": float(noisy_rmse)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--model", required=True)
    parser.add_argument("--data", required=True)

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    parser.add_argument(
        "--noise",
        type=float,
        default=0.05
    )

    args = parser.parse_args()

    test_noise(
        args.model,
        args.data,
        args.target,
        args.noise
    )