import argparse
import pandas as pd


def evaluate_emergency_response(
    csv_path,
    column="emergency_response_time"
):

    data = pd.read_csv(csv_path)

    if column not in data.columns:
        raise ValueError(f"Missing column: {column}")

    values = pd.to_numeric(
        data[column],
        errors="coerce"
    ).dropna()

    if values.empty:
        raise ValueError("No valid emergency response data")

    average = values.mean()
    maximum = values.max()
    minimum = values.min()

    print(
        "Average Emergency Response Time:",
        round(average, 2)
    )

    print(
        "Maximum Response Time:",
        round(maximum, 2)
    )

    print(
        "Minimum Response Time:",
        round(minimum, 2)
    )

    return {
        "average_response_time": float(average),
        "maximum_response_time": float(maximum),
        "minimum_response_time": float(minimum)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--csv", required=True)

    parser.add_argument(
        "--column",
        default="emergency_response_time"
    )

    args = parser.parse_args()

    evaluate_emergency_response(
        args.csv,
        args.column
    )