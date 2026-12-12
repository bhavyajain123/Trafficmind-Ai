import argparse
import pandas as pd


def evaluate_throughput(
    csv_path,
    column="vehicles_passed",
    time_column=None
):

    data = pd.read_csv(csv_path)

    if column not in data.columns:
        raise ValueError(f"Missing column: {column}")

    vehicles = pd.to_numeric(
        data[column],
        errors="coerce"
    ).dropna()

    if vehicles.empty:
        raise ValueError("No valid throughput data")

    total_vehicles = vehicles.sum()

    result = {
        "total_vehicles": float(total_vehicles),
        "average_per_observation": float(vehicles.mean())
    }

    if time_column:

        if time_column not in data.columns:
            raise ValueError(
                f"Missing time column: {time_column}"
            )

        timestamps = pd.to_datetime(
            data[time_column],
            errors="coerce"
        )

        valid = timestamps.notna()

        if not valid.any():
            raise ValueError("No valid timestamps")

        duration = (
            timestamps[valid].max()
            - timestamps[valid].min()
        ).total_seconds()

        if duration <= 0:
            raise ValueError(
                "Time duration must be positive"
            )

        result["vehicles_per_hour"] = float(
            total_vehicles * 3600 / duration
        )

    print("Total Vehicles Passed:", total_vehicles)
    print(
        "Average Per Observation:",
        round(result["average_per_observation"], 2)
    )

    if "vehicles_per_hour" in result:
        print(
            "Vehicles Per Hour:",
            round(result["vehicles_per_hour"], 2)
        )

    return result


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--csv", required=True)

    parser.add_argument(
        "--column",
        default="vehicles_passed"
    )

    parser.add_argument(
        "--time-column",
        default=None
    )

    args = parser.parse_args()

    evaluate_throughput(
        args.csv,
        args.column,
        args.time_column
    )