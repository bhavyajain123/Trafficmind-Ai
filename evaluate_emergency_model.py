
from pathlib import Path
from ultralytics import YOLO

ROOT = Path(__file__).resolve().parent

MODEL_PATH = ROOT / "ai-service" / "models" / "emergency_vehicle_10ep.pt"
DATA_YAML = ROOT / "ai-service" / "datasets" / "emergency-vehicles-clean" / "data.yaml"


def main():
    print("\n======================================")
    print(" TRAFFICMIND - EMERGENCY MODEL EVALUATION")
    print("======================================")

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

    model = YOLO(str(MODEL_PATH))

    metrics = model.val(
        data=str(DATA_YAML),
        split="val",
        imgsz=320,
        batch=8,
        device="cpu",
        workers=0,
        plots=True
    )

    print("\n========== VALIDATION RESULTS ==========")
    print(f"Precision : {metrics.box.mp:.4f}")
    print(f"Recall    : {metrics.box.mr:.4f}")
    print(f"mAP50     : {metrics.box.map50:.4f}")
    print(f"mAP50-95  : {metrics.box.map:.4f}")

    print("\n========== PER CLASS mAP50 ==========")

    for name, value in zip(model.names.values(), metrics.box.maps):
        print(f"{name}: {value:.4f}")

    print("\nEvaluation completed.")


if __name__ == "__main__":
    main()
