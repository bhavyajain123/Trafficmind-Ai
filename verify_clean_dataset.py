
from pathlib import Path
from collections import Counter

ROOT = Path("ai-service/datasets/emergency-vehicles-clean")

names = {
    0: "ambulance",
    1: "fire_truck",
    2: "police"
}

for split in ["train", "valid", "test"]:
    label_dir = ROOT / split / "labels"
    image_dir = ROOT / split / "images"

    counts = Counter()
    invalid = []
    empty_labels = 0

    for file in label_dir.glob("*.txt"):
        lines = file.read_text(encoding="utf-8").splitlines()

        if not lines:
            empty_labels += 1

        for line_no, line in enumerate(lines, 1):
            parts = line.split()

            try:
                class_id = int(parts[0])
                values = [float(x) for x in parts[1:]]

                if class_id not in names:
                    raise ValueError("Unknown class")

                if len(values) != 4:
                    raise ValueError("Not a YOLO bbox")

                cx, cy, w, h = values

                if not all(0 <= x <= 1 for x in values):
                    raise ValueError("Coordinates outside 0-1")

                if w <= 0 or h <= 0:
                    raise ValueError("Invalid dimensions")

                counts[class_id] += 1

            except (ValueError, IndexError) as error:
                invalid.append((file.name, line_no, str(error)))

    print(f"\n===== {split.upper()} =====")
    print("Images:", len(list(image_dir.iterdir())))
    print("Labels:", len(list(label_dir.glob("*.txt"))))
    print("Empty labels:", empty_labels)

    for class_id, name in names.items():
        print(f"{name}: {counts[class_id]}")

    print("Invalid annotations:", len(invalid))

    if invalid:
        print("Examples:", invalid[:5])
