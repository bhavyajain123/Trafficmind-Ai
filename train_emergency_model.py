
from pathlib import Path
import shutil
import torch
from ultralytics import YOLO

ROOT_DIR = Path(__file__).resolve().parent

DATA_YAML = (
    ROOT_DIR / "ai-service" / "datasets"
    / "emergency-vehicles-clean" / "data.yaml"
).resolve()

INITIAL_MODEL = (
    ROOT_DIR / "ai-service" / "models"
    / "emergency_vehicle_10ep.pt"
).resolve()

RUN_DIR = (ROOT_DIR / "runs" / "emergency").resolve()
MODEL_DIR = (ROOT_DIR / "ai-service" / "models").resolve()

EPOCHS = 15
IMAGE_SIZE = 416
BATCH_SIZE = 8
WORKERS = 0

RUN_NAME = "emergency_improved_v2"


def main():
    print("\n==========================================")
    print(" TRAFFICMIND - EMERGENCY MODEL IMPROVEMENT")
    print("==========================================")

    device = "cuda" if torch.cuda.is_available() else "cpu"

    print("Device:", device.upper())
    print("Dataset:", DATA_YAML)
    print("Starting checkpoint:", INITIAL_MODEL)
    print("Epochs:", EPOCHS)
    print("Image size:", IMAGE_SIZE)

    if not DATA_YAML.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_YAML}")

    if not INITIAL_MODEL.exists():
        raise FileNotFoundError(
            f"Existing model not found: {INITIAL_MODEL}"
        )

    RUN_DIR.mkdir(parents=True, exist_ok=True)
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    model = YOLO(str(INITIAL_MODEL))

    model.train(
        data=str(DATA_YAML),
        epochs=EPOCHS,
        imgsz=IMAGE_SIZE,
        batch=BATCH_SIZE,
        device=device,
        workers=WORKERS,

        pretrained=True,
        optimizer="auto",

        patience=5,
        fraction=1.0,

        cache=False,
        amp=(device == "cuda"),

        project=str(RUN_DIR),
        name=RUN_NAME,
        exist_ok=False,

        save=True,
        save_period=10,
        plots=True,
        verbose=True,

        seed=42,
        deterministic=True,

        close_mosaic=5,
        val=True,
        single_cls=False,
    )

    best_model = Path(model.trainer.best)

    print("\nTraining completed.")
    print("Best checkpoint:", best_model)

    if best_model.exists():
        destination = MODEL_DIR / "emergency_vehicle_v2.pt"
        shutil.copy2(best_model, destination)

        print("Improved model saved:", destination)
    else:
        print("WARNING: Best checkpoint not found.")

    print("\nPipeline finished.")


if __name__ == "__main__":
    main()
