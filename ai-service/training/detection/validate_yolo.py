import argparse
from ultralytics import YOLO


def validate_yolo(
    model_path,
    data_path,
    image_size=640
):

    model = YOLO(model_path)

    results = model.val(
        data=data_path,
        imgsz=image_size,
        split="val"
    )

    metrics = {
        "map50": float(results.box.map50),
        "map50_95": float(results.box.map),
        "precision": float(results.box.mp),
        "recall": float(results.box.mr)
    }

    print("Validation Results:")
    print(metrics)

    return metrics


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        default="ml/artifacts/detection/traffic_yolo/weights/best.pt"
    )

    parser.add_argument(
        "--data",
        default="data/detection.yaml"
    )

    parser.add_argument(
        "--imgsz",
        type=int,
        default=640
    )

    args = parser.parse_args()

    validate_yolo(
        args.model,
        args.data,
        args.imgsz
    )