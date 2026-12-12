"""Two-stage emergency-vehicle detector (fast to train on CPU).

Stage 1: pretrained COCO yolo11n finds every vehicle (car/bus/truck/motorbike).
Stage 2: a tiny classifier (yolo11n-cls) labels each crop as
         ambulance / fire_truck / police / other.

  python emergency_two_stage.py build     # make crop dataset from YOLO labels
  python emergency_two_stage.py train 5   # train classifier for 5 epochs (CPU)
  python emergency_two_stage.py eval      # image-level accuracy on test set
  python emergency_two_stage.py all       # everything
"""
import os
import shutil
import sys
from pathlib import Path

os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
import cv2  # noqa: E402
from ultralytics import YOLO  # noqa: E402

ROOT = Path(__file__).parent
DS = ROOT / "datasets/emergency-vehicles-clean"
CROPS = ROOT / "datasets/emergency-crops"
CLS_OUT = ROOT / "models/emergency_classifier.pt"
NAMES = ["ambulance", "fire_truck", "police"]
COCO_VEHICLES = [2, 3, 5, 7]  # car, motorcycle, bus, truck
SPLITS = {"train": "train", "val": "valid", "test": "test"}
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp"}


def read_boxes(lbl: Path, w: int, h: int):
    out = []
    if lbl.exists():
        for line in lbl.read_text().splitlines():
            p = line.split()
            if len(p) >= 5:
                c, x, y, bw, bh = int(p[0]), *map(float, p[1:5])
                out.append((c, (x - bw / 2) * w, (y - bh / 2) * h, (x + bw / 2) * w, (y + bh / 2) * h))
    return out


def iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    u = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / u if u > 0 else 0


def crop(img, box, pad=0.08):
    h, w = img.shape[:2]
    x1, y1, x2, y2 = box
    px, py = (x2 - x1) * pad, (y2 - y1) * pad
    x1, y1 = int(max(0, x1 - px)), int(max(0, y1 - py))
    x2, y2 = int(min(w, x2 + px)), int(min(h, y2 + py))
    if x2 - x1 < 12 or y2 - y1 < 12:
        return None
    return img[y1:y2, x1:x2]


def build():
    det = YOLO(str(ROOT / "yolo11n.pt"))
    if CROPS.exists():
        shutil.rmtree(CROPS)
    for split, folder in SPLITS.items():
        if split == "test":
            continue  # test is judged on full images in eval()
        for n in NAMES + ["other"]:
            (CROPS / split / n).mkdir(parents=True, exist_ok=True)
        imgs = sorted(p for p in (DS / folder / "images").iterdir() if p.suffix.lower() in IMG_EXT)
        counts = dict.fromkeys(NAMES + ["other"], 0)
        for i, p in enumerate(imgs):
            img = cv2.imread(str(p))
            if img is None:
                continue
            h, w = img.shape[:2]
            gt = read_boxes(DS / folder / "labels" / f"{p.stem}.txt", w, h)
            for j, (c, *b) in enumerate(gt):
                c_img = crop(img, b)
                if c_img is not None and 0 <= c < 3:
                    cv2.imwrite(str(CROPS / split / NAMES[c] / f"{p.stem}_{j}.jpg"), c_img)
                    counts[NAMES[c]] += 1
            # "other": COCO vehicles that do not overlap any emergency box
            r = det.predict(img, imgsz=416, conf=0.35, classes=COCO_VEHICLES, device="cpu", verbose=False)[0]
            for k, b in enumerate(r.boxes.xyxy.tolist()[:4]):
                if all(iou(b, g[1:]) < 0.2 for g in gt):
                    c_img = crop(img, b)
                    if c_img is not None:
                        cv2.imwrite(str(CROPS / split / "other" / f"{p.stem}_o{k}.jpg"), c_img)
                        counts["other"] += 1
            if i % 500 == 0:
                print(f"[{split}] {i}/{len(imgs)} {counts}", flush=True)
        print(f"[{split}] done {counts}", flush=True)


def train(epochs=15):
    m = YOLO("yolo11n-cls.pt")
    m.train(data=str(CROPS), epochs=epochs, imgsz=128, batch=64, device="cpu", workers=4,
            patience=5, project=str(ROOT / "runs/emergency_cls"), name="cls", exist_ok=True, plots=False)
    shutil.copy(Path(m.trainer.best), CLS_OUT)
    print(f"classifier saved -> {CLS_OUT}")


def predict_image(det, cls, img, det_conf=0.25, cls_conf=0.5):
    """Return (set of emergency classes, list of (cls, box))."""
    found, boxes = set(), []
    r = det.predict(img, imgsz=416, conf=det_conf, classes=COCO_VEHICLES, device="cpu", verbose=False)[0]
    crops, bxs = [], []
    for b in r.boxes.xyxy.tolist():
        c = crop(img, b)
        if c is not None:
            crops.append(c)
            bxs.append(b)
    if crops:
        for pr, b in zip(cls.predict(crops, imgsz=128, device="cpu", verbose=False), bxs):
            top = pr.names[pr.probs.top1]
            if top in NAMES and pr.probs.top1conf >= cls_conf:
                found.add(NAMES.index(top))
                boxes.append((top, b))
    return found, boxes


def evaluate():
    det, cls = YOLO(str(ROOT / "yolo11n.pt")), YOLO(str(CLS_OUT))
    imgs = sorted(p for p in (DS / "test/images").iterdir() if p.suffix.lower() in IMG_EXT)
    data = []
    for p in imgs:
        img = cv2.imread(str(p))
        h, w = img.shape[:2]
        actual = {g[0] for g in read_boxes(DS / "test/labels" / f"{p.stem}.txt", w, h)}
        data.append((img, actual))
    print("\n===== TWO-STAGE IMAGE LEVEL ACCURACY (test set) =====")
    for cc in (0.5, 0.6, 0.7, 0.8):
        ok = tp = fn = fp = 0
        for img, actual in data:
            pred, _ = predict_image(det, cls, img, cls_conf=cc)
            ok += pred == actual
            tp += len(pred & actual); fn += len(actual - pred); fp += len(pred - actual)
        print(f"cls_conf {cc:.1f}: accuracy {ok / len(data) * 100:.2f}% | "
              f"class recall {tp / max(1, tp + fn) * 100:.1f}% | class precision {tp / max(1, tp + fp) * 100:.1f}%",
              flush=True)


if __name__ == "__main__":
    step = sys.argv[1] if len(sys.argv) > 1 else "all"
    if step in ("build", "all"):
        build()
    if step in ("train", "all"):
        n = [a for a in sys.argv[2:] if a.isdigit()]
        train(int(n[0]) if n else 5)
    if step in ("eval", "all"):
        evaluate()
