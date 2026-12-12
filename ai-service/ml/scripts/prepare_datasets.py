import argparse
import os
import pandas as pd

from sklearn.model_selection import train_test_split


def prepare_dataset(
    input_path,
    output_dir,
    target_column,
    test_size=0.1,
    validation_size=0.2
):

    data = pd.read_csv(input_path)

    if data.empty:
        raise ValueError("Dataset is empty")

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    data = data.drop_duplicates()
    data = data.dropna(subset=[target_column])

    train_data, test_data = train_test_split(
        data,
        test_size=test_size,
        random_state=42
    )

    relative_validation_size = (
        validation_size / (1 - test_size)
    )

    train_data, validation_data = train_test_split(
        train_data,
        test_size=relative_validation_size,
        random_state=42
    )

    os.makedirs(output_dir, exist_ok=True)

    train_data.to_csv(
        os.path.join(output_dir, "train.csv"),
        index=False
    )

    validation_data.to_csv(
        os.path.join(output_dir, "validation.csv"),
        index=False
    )

    test_data.to_csv(
        os.path.join(output_dir, "test.csv"),
        index=False
    )

    return {
        "train_rows": len(train_data),
        "validation_rows": len(validation_data),
        "test_rows": len(test_data)
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--input",
        default="data/raw/traffic.csv"
    )

    parser.add_argument(
        "--output",
        default="data/splits"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    args = parser.parse_args()

    result = prepare_dataset(
        args.input,
        args.output,
        args.target
    )

    print(result)