from ultralytics import YOLO

from app.config import settings
from app.core.logging import logger

try:
    from app.core.constants import VEHICLE_CLASSES
except ModuleNotFoundError as exc:
    if exc.name != "app":
        raise
    from core.constants import VEHICLE_CLASSES


class VehicleTracker:
    def __init__(
        self, model_path: str | None = None, tracker_config: str = "bytetrack.yaml"
    ):

        self.model = YOLO(model_path or settings.YOLO_MODEL)

        self.tracker_config = tracker_config
        self.class_names = VEHICLE_CLASSES

        logger.info("ByteTrack vehicle tracker initialized")

    def update(self, frame):

        if frame is None:
            raise ValueError("Input frame cannot be empty")

        results = self.model.track(
            source=frame,
            persist=True,
            tracker=self.tracker_config,
            conf=settings.CONFIDENCE_THRESHOLD,
            iou=settings.IOU_THRESHOLD,
            device=(settings.DEVICE if settings.DEVICE != "auto" else None),
            verbose=False,
        )

        tracked_vehicles = []

        for result in results:
            if result.boxes is None:
                continue

            boxes = result.boxes

            if boxes.id is None:
                continue

            track_ids = boxes.id.int().cpu().tolist()
            class_ids = boxes.cls.int().cpu().tolist()
            confidences = boxes.conf.cpu().tolist()
            coordinates = boxes.xyxy.int().cpu().tolist()

            for track_id, class_id, confidence, bbox in zip(
                track_ids, class_ids, confidences, coordinates
            ):
                if class_id not in self.class_names:
                    continue

                tracked_vehicles.append(
                    {
                        "track_id": int(track_id),
                        "vehicle_type": self.class_names[class_id],
                        "confidence": round(float(confidence), 4),
                        "bbox": bbox,
                    }
                )

        return tracked_vehicles

    def reset(self):

        self.model = YOLO(self.model.ckpt_path)

        logger.info("Vehicle tracking state reset")
