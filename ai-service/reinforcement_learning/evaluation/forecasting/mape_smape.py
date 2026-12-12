import argparse
import numpy as np
import pandas as pd


def calculate_mape(actual, predicted):

    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)

    mask = actual != 0

    if not np.any(mask):
        return None

    percentage_error = np.abs(
        (actual[mask] - predicted[mask]) /
        actual[mask]
    )

    return float(
        np.mean(percentage_error) * 100
    )


def calculate_smape(actual, predicted):

    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)

    denominator = (
        np.abs(actual) + np.abs(predicted)
    )

    mask = denominator != 0

    if not np.any(mask):
        return 0.0

    errors = (
        2 * np.abs(actual[mask] - predicted[mask]) /
        denominator[mask]
    )

    return float(
        np.mean(errors) * 100
    )


def evaluate_percentage_errors(
    csv_path,
    actual_column="actual",
    predicted_column="predicted"
):

    data = pd.read_csv(csv_path)

    data = data[
        [actual_column, predicted_column]
    ].dropna()

    actual = data[actual_column]
    predicted = data[predicted_column]

    mape = calculate_mape(
        actual,
        predicted
    )

    smape = calculate_smape(
        actual,
        predicted
    )

    print("MAPE:", mape)
    print("sMAPE:", smape)

    return {
        "mape": mape,
        "smape": smape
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

    evaluate_percentage_errors(
        args.csv,
        args.actual,
        args.predicted
    )