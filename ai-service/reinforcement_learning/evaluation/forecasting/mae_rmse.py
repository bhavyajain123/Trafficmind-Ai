import argparse
import numpy as np
import pandas as pd

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error
)


def calculate_metrics(
    csv_path,
    actual_column="actual",
    predicted_column="predicted"
):

    data = pd.read_csv(csv_path)

    required = [
        actual_column,
        predicted_column
    ]

    for column in required:

        if column not in data.columns:
            raise ValueError(
                f"Missing column: {column}"
            )

    data = data[required].dropna()

    if data.empty:
        raise ValueError("No valid prediction records")

    actual = data[actual_column]
    predicted = data[predicted_column]

    mae = mean_absolute_error(
        actual,
        predicted
    )

    rmse = np.sqrt(
        mean_squared_error(
            actual,
            predicted
        )
    )

    print("Forecasting Metrics")
    print("MAE:", round(mae, 4))
    print("RMSE:", round(rmse, 4))

    return {
        "mae": float(mae),
        "rmse": float(rmse)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--csv",
        required=True
    )

    parser.add_argument(
        "--actual",
        default="actual"
    )

    parser.add_argument(
        "--predicted",
        default="predicted"
    )

    args = parser.parse_args()

    calculate_metrics(
        args.csv,
        args.actual,
        args.predicted
    )