import argparse
import os
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.metrics import (
    confusion_matrix,
    classification_report,
    ConfusionMatrixDisplay
)


def evaluate_confusion_matrix(
    csv_path,
    output_path="ml/artifacts/metrics/detection_confusion_matrix.png"
):

    data = pd.read_csv(csv_path)

    required_columns = [
        "true_class",
        "predicted_class"
    ]

    for column in required_columns:

        if column not in data.columns:
            raise ValueError(
                f"Missing column: {column}"
            )

    data = data.dropna(
        subset=required_columns
    )

    if data.empty:
        raise ValueError("No valid evaluation records found")

    y_true = data["true_class"]
    y_pred = data["predicted_class"]

    classes = sorted(
        set(y_true) | set(y_pred)
    )

    matrix = confusion_matrix(
        y_true,
        y_pred,
        labels=classes
    )

    print("\nClassification Report")

    print(
        classification_report(
            y_true,
            y_pred,
            labels=classes,
            zero_division=0
        )
    )

    display = ConfusionMatrixDisplay(
        confusion_matrix=matrix,
        display_labels=classes
    )

    display.plot(
        cmap="Blues",
        xticks_rotation=45
    )

    plt.title("Detection Confusion Matrix")
    plt.tight_layout()

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    plt.savefig(output_path)
    plt.close()

    print("Confusion matrix saved:", output_path)

    return matrix


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--csv",
        required=True
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/metrics/detection_confusion_matrix.png"
    )

    args = parser.parse_args()

    evaluate_confusion_matrix(
        args.csv,
        args.output
    )