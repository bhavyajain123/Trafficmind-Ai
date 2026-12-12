import argparse
from ultralytics import YOLO


def evaluate_map(
    model_path,
    data_path,
    image_size=640,
    batch_size=16
):

    model = YOLO(model_path)

    results = model.val(
        data=data_path,
        imgsz=image_size,
        batch=batch_size
    )

    metrics = results.box

    evaluation = {
        "map50": float(metrics.map50),
        "map50_95": float(metrics.map),
        "precision": float(metrics.mp),
        "recall": float(metrics.mr)
    }

    print("\nDetection Evaluation")

    for name, value in evaluation.items():

        print(
            f"{name}: {value:.4f}"
        )

    return evaluation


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

    parser.add_argument(
        "--batch",
        type=int,
        default=16
    )

    args = parser.parse_args()

    evaluate_map(
        args.model,
        args.data,
        args.imgsz,
        args.batch
    )