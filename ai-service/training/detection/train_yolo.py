import argparse
import os
from ultralytics import YOLO


def train_yolo(
    data_path,
    model_name="yolov8n.pt",
    epochs=50,
    image_size=640,
    batch_size=16
):

    if not os.path.exists(data_path):
        raise FileNotFoundError(data_path)

    model = YOLO(model_name)

    results = model.train(
        data=data_path,
        epochs=epochs,
        imgsz=image_size,
        batch=batch_size,
        project="ml/artifacts/detection",
        name="traffic_yolo",
        exist_ok=True
    )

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

    parser.add_argument("--epochs", type=int, default=50)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--batch", type=int, default=16)

    args = parser.parse_args()

    train_yolo(
        args.data,
        args.model,
        args.epochs,
        args.imgsz,
        args.batch
    )