from app.config import settings


class PedestrianDetector:
    PERSON_CLASS_ID = 0

    def __init__(self, model_path=None, confidence=0.40):
        self.model_path = model_path or settings.YOLO_MODEL
        self.confidence = confidence
        from ultralytics import YOLO  # lazy: torch is heavy, load only when used

        self.model = YOLO(self.model_path)

    def detect_pedestrians(self, image):
        if image is None:
            raise ValueError("Input image cannot be empty")

        results = self.model.predict(
            source=image,
            conf=self.confidence,
            iou=settings.IOU_THRESHOLD,
            device=None if settings.DEVICE == "auto" else settings.DEVICE,
            verbose=False
        )

        detections = []

        for result in results:
            if result.boxes is None:
                continue

            for box in result.boxes:
                class_id = int(box.cls.item())

                if class_id != self.PERSON_CLASS_ID:
                    continue

                detections.append({
                    "class_id": class_id,
                    "class_name": "pedestrian",
                    "confidence": round(float(box.conf.item()), 4),
                    "bbox": [
                        int(value)
                        for value in box.xyxy[0].tolist()
                    ]
                })

        return detections

    def count_pedestrians(self, image):
        return len(self.detect_pedestrians(image))

    def get_pedestrian_summary(self, image):
        people = self.detect_pedestrians(image)

        return {
            "total_pedestrians": len(people),
            "detections": people
        }
