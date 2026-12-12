"""Fine-tune the emergency-vehicle YOLO model and report accuracy.

Run:  python train_emergency_fast.py            (default 30 epochs)
      python train_emergency_fast.py 50         (custom epochs)
Starts from models/emergency_vehicle_10ep.pt (already trained 10 epochs),
so it improves faster than training from scratch. Stops early if no gain
for 8 epochs. Best weights are copied to models/emergency_vehicle_best.pt.
"""
import os
import shutil
import sys
from pathlib import Path

os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"  # fixes the OMP Error #15 crash

from ultralytics import YOLO  # noqa: E402

ROOT = Path(__file__).parent
DATA = ROOT / "datasets/emergency-vehicles-clean/data.yaml"
OUT = ROOT / "models/emergency_vehicle_best.pt"
_nums = [a for a in sys.argv[1:] if a.isdigit()]
EPOCHS = int(_nums[0]) if _nums else 30
LITE = "--lite" in sys.argv  # CPU-friendly: smaller images, half data, frozen backbone
FAST = "--fast" in sys.argv  # CPU: small images + half data, but whole model learns
IMGSZ = 320 if (LITE or FAST) else 416
# Continue from the best model so far, if one exists.
START = ROOT / ("models/emergency_vehicle_best.pt" if (ROOT / "models/emergency_vehicle_best.pt").exists() else "models/emergency_vehicle_10ep.pt")


def image_accuracy(model_path: Path, conf: float) -> float:
    model = YOLO(str(model_path))
    img_dir = ROOT / "datasets/emergency-vehicles-clean/test/images"
    lbl_dir = ROOT / "datasets/emergency-vehicles-clean/test/labels"
    imgs = sorted(p for p in img_dir.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
    correct = 0
    for r, p in zip(model.predict([str(i) for i in imgs], imgsz=IMGSZ, conf=conf, device="cpu",
                                  verbose=False, stream=True), imgs):
        lp = lbl_dir / f"{p.stem}.txt"
        actual = {int(l.split()[0]) for l in lp.read_text().splitlines() if l.strip()} if lp.exists() else set()
        pred = {int(c) for c in r.boxes.cls.tolist()} if r.boxes is not None else set()
        correct += actual == pred
    return correct / len(imgs) * 100


def main():
    model = YOLO(str(START))
    model.train(
        data=str(DATA), epochs=EPOCHS, imgsz=IMGSZ, batch=16, device="cpu",
        workers=4, cache="ram", patience=8, optimizer="AdamW", lr0=0.001,
        cos_lr=True, close_mosaic=3 if LITE else 5,
        freeze=10 if LITE else None, fraction=0.5 if (LITE or FAST) else 1.0, project=str(ROOT / "runs/emergency"),
        name="finetune", exist_ok=True, plots=False,
    )
    best = Path(model.trainer.best)
    if OUT.exists():
        shutil.copy(OUT, OUT.with_name("emergency_vehicle_best_prev.pt"))
    shutil.copy(best, OUT)
    print(f"\nBest weights saved to {OUT}")

    m = YOLO(str(OUT)).val(data=str(DATA), split="test", imgsz=IMGSZ, device="cpu", plots=False)
    print(f"\nPrecision {m.box.mp:.3f} | Recall {m.box.mr:.3f} | mAP50 {m.box.map50:.3f} | mAP50-95 {m.box.map:.3f}")

    print("\n===== IMAGE LEVEL ACCURACY (by confidence threshold) =====")
    for conf in (0.25, 0.35, 0.45, 0.55):
        print(f"conf {conf:.2f}: {image_accuracy(OUT, conf):.2f}%")


if __name__ == "__main__":
    main()
