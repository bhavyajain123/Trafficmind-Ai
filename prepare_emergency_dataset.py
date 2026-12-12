
from pathlib import Path
import shutil

SOURCE = Path("ai-service/datasets/emergency-vehicles")
OUTPUT = Path("ai-service/datasets/emergency-vehicles-clean")


CLASS_MAP = {
    2: 0,   
    3: 0,  
    4: 0,   
    11: 1,  
    17: 2,  
}

CLASS_NAMES = ["ambulance", "fire_truck", "police"]

IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"]


def convert_annotation(parts):
    """Convert YOLO bbox or polygon to YOLO detection bbox."""
    values = [float(x) for x in parts[1:]]

    if len(values) == 4:
        cx, cy, width, height = values

    elif len(values) >= 6 and len(values) % 2 == 0:
        xs = values[0::2]
        ys = values[1::2]

        x_min, x_max = min(xs), max(xs)
        y_min, y_max = min(ys), max(ys)

        cx = (x_min + x_max) / 2
        cy = (y_min + y_max) / 2
        width = x_max - x_min
        height = y_max - y_min

    else:
        raise ValueError(
            f"Unsupported annotation coordinate count: {len(values)}"
        )

   
    if not all(0 <= x <= 1 for x in [cx, cy, width, height]):
        raise ValueError(f"Invalid normalized bbox: {cx, cy, width, height}")

    if width <= 0 or height <= 0:
        raise ValueError(f"Invalid bbox dimensions: {width}, {height}")

    return f"{cx:.8f} {cy:.8f} {width:.8f} {height:.8f}"


def find_image(image_dir, stem):
    for ext in IMAGE_EXTENSIONS:
        image = image_dir / f"{stem}{ext}"
        if image.exists():
            return image
    return None


total_annotations = 0
converted_polygons = 0
skipped_annotations = 0

for split in ["train", "valid", "test"]:
    source_images = SOURCE / split / "images"
    source_labels = SOURCE / split / "labels"

    output_images = OUTPUT / split / "images"
    output_labels = OUTPUT / split / "labels"

    output_images.mkdir(parents=True, exist_ok=True)
    output_labels.mkdir(parents=True, exist_ok=True)

    for image_path in source_images.iterdir():
        if image_path.suffix.lower() not in IMAGE_EXTENSIONS:
            continue

        label_path = source_labels / f"{image_path.stem}.txt"

        shutil.copy2(image_path, output_images / image_path.name)

        cleaned_lines = []

        if label_path.exists():
            for line_number, line in enumerate(
                label_path.read_text(encoding="utf-8").splitlines(), 1
            ):
                parts = line.strip().split()

                if not parts:
                    continue

                try:
                    original_class = int(parts[0])
                except ValueError:
                    raise ValueError(
                        f"Invalid class ID: {label_path}, line {line_number}"
                    )

                if original_class not in CLASS_MAP:
                    continue

                try:
                    bbox = convert_annotation(parts)
                except ValueError as error:
                    raise ValueError(
                        f"{label_path}, line {line_number}: {error}"
                    ) from error

                if len(parts) - 1 > 4:
                    converted_polygons += 1

                final_class = CLASS_MAP[original_class]
                cleaned_lines.append(f"{final_class} {bbox}")
                total_annotations += 1

        # Empty file is valid: image contains no target emergency vehicle
        output_label = output_labels / f"{image_path.stem}.txt"
        output_label.write_text(
            "\n".join(cleaned_lines),
            encoding="utf-8"
        )

    print(f"{split.upper()} completed")



yaml_path = OUTPUT / "data.yaml"
yaml_root = OUTPUT.resolve().as_posix()

yaml_content = f"""path: {yaml_root}
train: train/images
val: valid/images
test: test/images

nc: 3
names: ['ambulance', 'fire_truck', 'police']
"""

yaml_path.write_text(yaml_content, encoding="utf-8")

print("\n===== DATASET PREPARATION COMPLETE =====")
print("Output:", OUTPUT.resolve())
print("Total retained annotations:", total_annotations)
print("Converted polygon annotations:", converted_polygons)
print("Skipped malformed annotations:", skipped_annotations)
print("YAML:", yaml_path.resolve())
