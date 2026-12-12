import argparse
import pandas as pd


def evaluate_queue_length(
    csv_path,
    column="queue_length"
):

    data = pd.read_csv(csv_path)

    if column not in data.columns:
        raise ValueError(f"Missing column: {column}")

    values = pd.to_numeric(
        data[column],
        errors="coerce"
    ).dropna()

    if values.empty:
        raise ValueError("No valid queue-length data")

    average = values.mean()
    maximum = values.max()

    print("Average Queue Length:", round(average, 2))
    print("Maximum Queue Length:", round(maximum, 2))

    return {
        "average_queue_length": float(average),
        "maximum_queue_length": float(maximum)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--csv", required=True)
    parser.add_argument(
        "--column",
        default="queue_length"
    )

    args = parser.parse_args()

    evaluate_queue_length(
        args.csv,
        args.column
    )