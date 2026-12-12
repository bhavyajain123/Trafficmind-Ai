import argparse
import numpy as np
import pandas as pd
import joblib

from sklearn.metrics import mean_absolute_error


def introduce_missing_data(
    data,
    missing_ratio=0.1
):

    modified_data = data.copy()

    numeric_columns = modified_data.select_dtypes(
        include=[np.number]
    ).columns

    for column in numeric_columns:

        missing_mask = (
            np.random.random(len(modified_data))
            < missing_ratio
        )

        modified_data.loc[
            missing_mask,
            column
        ] = np.nan

    return modified_data


def test_missing_data(
    model_path,
    csv_path,
    target_column="traffic_count",
    missing_ratio=0.1
):

    data = pd.read_csv(csv_path).dropna()

    X = data.drop(columns=[target_column])
    y = data[target_column]

    model = joblib.load(model_path)

    normal_predictions = model.predict(X)

    modified_X = introduce_missing_data(
        X,
        missing_ratio
    )

    # Median imputation for missing numeric values.
    modified_X = modified_X.fillna(
        X.median()
    )

    modified_predictions = model.predict(
        modified_X
    )

    normal_mae = mean_absolute_error(
        y,
        normal_predictions
    )

    modified_mae = mean_absolute_error(
        y,
        modified_predictions
    )

    print("Normal MAE:", normal_mae)
    print("Missing Data MAE:", modified_mae)

    return {
        "normal_mae": float(normal_mae),
        "missing_data_mae": float(modified_mae),
        "missing_ratio": missing_ratio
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
        "--missing-ratio",
        type=float,
        default=0.1
    )

    args = parser.parse_args()

    test_missing_data(
        args.model,
        args.data,
        args.target,
        args.missing_ratio
    )