
from pathlib import Path
from collections import defaultdict, Counter

ROOT = Path("ai-service/datasets/emergency-vehicles")

TARGET_CLASSES = {
    2: "ambulance",
    3: "ambulance_108",
    4: "ambulance_SOL",
    11: "fire_truck",
    12: "fireladder",
    17: "police",
}

for split in ["train", "valid", "test"]:
    label_dir = ROOT / split / "labels"
    stats = defaultdict(Counter)

    for file in label_dir.glob("*.txt"):
        for line in file.read_text(encoding="utf-8").splitlines():
            parts = line.strip().split()
            if not parts:
                continue

            class_id = int(parts[0])
            coordinate_count = len(parts) - 1

            if coordinate_count == 4:
                fmt = "bbox"
            elif coordinate_count >= 6 and coordinate_count % 2 == 0:
                fmt = "polygon"
            else:
                fmt = "other"

            stats[class_id][fmt] += 1

    print(f"\n===== {split.upper()} =====")

    for class_id, name in TARGET_CLASSES.items():
        print(
            f"{class_id} ({name}): "
            f"{dict(stats[class_id])}"
        )
