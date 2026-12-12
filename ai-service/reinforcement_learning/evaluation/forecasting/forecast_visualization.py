import argparse
import os
import pandas as pd
import matplotlib.pyplot as plt


def visualize_forecast(
    csv_path,
    output_path="ml/artifacts/plots/forecast_comparison.png",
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
        raise ValueError("No valid forecast data")

    plt.figure(figsize=(12, 6))

    plt.plot(
        data[actual_column].values,
        label="Actual Traffic",
        linewidth=2
    )

    plt.plot(
        data[predicted_column].values,
        label="Predicted Traffic",
        linestyle="--"
    )

    plt.title("Actual vs Predicted Traffic")

    plt.xlabel("Time Steps")
    plt.ylabel("Traffic Count")

    plt.legend()
    plt.grid(True)

    plt.tight_layout()

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    plt.savefig(output_path)

    plt.close()

    print(
        "Forecast graph saved:",
        output_path
    )


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--csv",
        required=True
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/plots/forecast_comparison.png"
    )

    args = parser.parse_args()

    visualize_forecast(
        args.csv,
        args.output
    )