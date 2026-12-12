from pathlib import Path
from ultralytics import YOLO

MODEL_PATH = "models/emergency_vehicle_10ep.pt"
IMAGE_DIR = Path("datasets/emergency-vehicles-clean/test/images")
LABEL_DIR = Path("datasets/emergency-vehicles-clean/test/labels")

model = YOLO(MODEL_PATH)

images = []
for ext in ("*.jpg", "*.jpeg", "*.png", "*.webp"):
    images.extend(IMAGE_DIR.glob(ext))

correct = 0
total = 0

for image_path in sorted(images):
    label_path = LABEL_DIR / f"{image_path.stem}.txt"

    actual_classes = set()
    if label_path.exists():
        for line in label_path.read_text().splitlines():
            parts = line.split()
            if parts:
                actual_classes.add(int(parts[0]))

    result = model.predict(
        source=str(image_path),
        imgsz=320,
        conf=0.25,
        device="cpu",
        verbose=False
    )[0]

    predicted_classes = set()
    if result.boxes is not None:
        predicted_classes = set(
            int(x) for x in result.boxes.cls.tolist()
        )

    if actual_classes == predicted_classes:
        correct += 1

    total += 1

accuracy = (correct / total * 100) if total else 0

print("\n===== IMAGE LEVEL ACCURACY =====")
print("Total test images:", total)
print("Correctly classified images:", correct)
print("Incorrectly classified images:", total - correct)
print(f"Image-Level Accuracy: {accuracy:.2f}%")
