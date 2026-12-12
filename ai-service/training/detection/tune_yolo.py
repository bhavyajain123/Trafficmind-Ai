import argparse
from ultralytics import YOLO


def tune_yolo(
    data_path,
    model_name="yolov8n.pt",
    epochs=30,
    iterations=10
):

    model = YOLO(model_name)

    results = model.tune(
        data=data_path,
        epochs=epochs,
        iterations=iterations,
        imgsz=640,
        batch=16,
        optimizer="AdamW",
        project="ml/artifacts/detection",
        name="yolo_tuning"
    )

    print("Hyperparameter tuning completed")

    return results


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data",
        default="data/detection.yaml"
    )

    parser.add_argument(
        "--model",
        default="yolov8n.pt"
    )

    parser.add_argument(
        "--epochs",
        type=int,
        default=30
    )

    parser.add_argument(
        "--iterations",
        type=int,
        default=10
    )

    args = parser.parse_args()

    tune_yolo(
        args.data,
        args.model,
        args.epochs,
        args.iterations
    )