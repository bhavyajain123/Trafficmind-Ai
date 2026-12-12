import argparse
import pandas as pd


def evaluate_waiting_time(
    csv_path,
    column="waiting_time"
):

    data = pd.read_csv(csv_path)

    if column not in data.columns:
        raise ValueError(f"Missing column: {column}")

    values = pd.to_numeric(
        data[column],
        errors="coerce"
    ).dropna()

    if values.empty:
        raise ValueError("No valid waiting-time data")

    average = values.mean()
    maximum = values.max()
    minimum = values.min()

    print("Average Waiting Time:", round(average, 2))
    print("Maximum Waiting Time:", round(maximum, 2))
    print("Minimum Waiting Time:", round(minimum, 2))

    return {
        "average_waiting_time": float(average),
        "maximum_waiting_time": float(maximum),
        "minimum_waiting_time": float(minimum)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--csv", required=True)
    parser.add_argument(
        "--column",
        default="waiting_time"
    )

    args = parser.parse_args()

    evaluate_waiting_time(
        args.csv,
        args.column
    )