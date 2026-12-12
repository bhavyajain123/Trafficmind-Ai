import argparse
from ultralytics import YOLO


def export_yolo(
    model_path,
    export_format="onnx",
    image_size=640
):

    model = YOLO(model_path)

    exported_path = model.export(
        format=export_format,
        imgsz=image_size
    )

    print(f"Export completed: {exported_path}")

    return exported_path


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        default="ml/artifacts/detection/traffic_yolo/weights/best.pt"
    )

    parser.add_argument(
        "--format",
        default="onnx",
        choices=["onnx", "torchscript", "engine", "openvino"]
    )

    parser.add_argument(
        "--imgsz",
        type=int,
        default=640
    )

    args = parser.parse_args()

    export_yolo(
        args.model,
        args.format,
        args.imgsz
    )