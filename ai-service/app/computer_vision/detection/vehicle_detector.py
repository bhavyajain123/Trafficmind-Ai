from pathlib import Path
from typing import Any

import cv2

from app.config import settings
from app.core.logging import logger


class VehicleDetector:
    """YOLO-backed detector. The model is loaded lazily when the detector is created."""

    def __init__(self, model_path: str | None = None, confidence: float | None = None):
        try:
            from ultralytics import YOLO
        except ImportError as exc:
            raise ImportError("Install ultralytics to use VehicleDetector") from exc
        self.model_path = model_path or settings.YOLO_MODEL
        self.confidence = (
            confidence if confidence is not None else settings.CONFIDENCE_THRESHOLD
        )
        self.model = YOLO(self.model_path)
        self.class_names = {2: "car", 3: "motorcycle", 5: "bus", 7: "truck"}
        logger.info("Vehicle detector initialized with %s", self.model_path)

    def detect(self, frame, confidence: float | None = None) -> list[dict[str, Any]]:
        if frame is None:
            raise ValueError("Input frame cannot be empty")
        conf = self.confidence if confidence is None else confidence
        results = self.model.predict(
            source=frame,
            conf=conf,
            iou=settings.IOU_THRESHOLD,
            device=None if settings.DEVICE == "auto" else settings.DEVICE,
            verbose=False,
        )
        detections = []
        for result in results:
            if result.boxes is None:
                continue
            names = result.names
            for box in result.boxes:
                class_id = int(box.cls.item())
                label = str(names.get(class_id, class_id)).lower()
                if label not in {"car", "motorcycle", "bus", "truck", "bicycle"}:
                    continue
                xyxy = [int(v) for v in box.xyxy[0].tolist()]
                detections.append(
                    {
                        "class_id": class_id,
                        "vehicle_type": label,
                        "confidence": round(float(box.conf.item()), 4),
                        "bbox": xyxy,
                    }
                )
        return detections

    def detect_from_image(self, image_path: str):
        path = Path(image_path)
        if not path.exists():
            raise FileNotFoundError(path)
        frame = cv2.imread(str(path))
        if frame is None:
            raise ValueError(f"Unable to read image: {path}")
        return self.detect(frame)

    def annotate(self, frame, detections):
        annotated = frame.copy()
        for item in detections:
            x1, y1, x2, y2 = item["bbox"]
            label = (
                f"{item.get('vehicle_type', 'vehicle')} {item.get('confidence', 0):.2f}"
            )
            cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 220, 120), 2)
            cv2.putText(
                annotated,
                label,
                (x1, max(20, y1 - 8)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 220, 120),
                2,
            )
        return annotated

    @staticmethod
    def count_vehicles(detections):
        counts = {}
        for item in detections:
            name = item.get("vehicle_type", "unknown")
            counts[name] = counts.get(name, 0) + 1
        return {"total_vehicles": len(detections), "vehicle_counts": counts}
