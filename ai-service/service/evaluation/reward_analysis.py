import argparse
import pandas as pd
import matplotlib.pyplot as plt
import os


def analyze_rewards(
    csv_path,
    column="reward",
    output_path="ml/artifacts/plots/reward_analysis.png"
):

    data = pd.read_csv(csv_path)

    if column not in data.columns:
        raise ValueError(f"Missing column: {column}")

    rewards = pd.to_numeric(
        data[column],
        errors="coerce"
    ).dropna()

    if rewards.empty:
        raise ValueError("No valid reward data")

    average = rewards.mean()
    maximum = rewards.max()
    minimum = rewards.min()
    total = rewards.sum()

    print("Reward Analysis")

    print("Average Reward:", round(average, 4))
    print("Maximum Reward:", round(maximum, 4))
    print("Minimum Reward:", round(minimum, 4))
    print("Total Reward:", round(total, 4))

    plt.figure(figsize=(10, 5))

    plt.plot(
        rewards.reset_index(drop=True),
        label="Reward"
    )

    plt.axhline(
        average,
        linestyle="--",
        label="Average Reward"
    )

    plt.title("RL Agent Reward Analysis")
    plt.xlabel("Observation")
    plt.ylabel("Reward")

    plt.legend()
    plt.grid(True)
    plt.tight_layout()

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    plt.savefig(output_path)
    plt.close()

    print("Reward graph saved:", output_path)

    return {
        "average_reward": float(average),
        "maximum_reward": float(maximum),
        "minimum_reward": float(minimum),
        "total_reward": float(total)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--csv", required=True)

    parser.add_argument(
        "--column",
        default="reward"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/plots/reward_analysis.png"
    )

    args = parser.parse_args()

    analyze_rewards(
        args.csv,
        args.column,
        args.output
    )