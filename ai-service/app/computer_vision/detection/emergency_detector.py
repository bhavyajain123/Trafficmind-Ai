class EmergencyDetector:
    """Optional custom YOLO model wrapper for emergency vehicles."""

    LABELS = {
        "ambulance": "ambulance",
        "fire truck": "fire_truck",
        "fire_truck": "fire_truck",
        "police car": "police_vehicle",
        "police_vehicle": "police_vehicle",
    }

    def __init__(self, model_path=None, confidence_threshold=0.5):
        self.confidence_threshold = confidence_threshold
        self.model = None
        if model_path:
            try:
                from ultralytics import YOLO
            except ImportError as exc:
                raise ImportError(
                    "Install ultralytics for emergency detection"
                ) from exc
            self.model = YOLO(model_path)

    def detect(self, frame):
        if self.model is None:
            raise RuntimeError(
                "Configure a custom emergency-vehicle model before inference"
            )
        if frame is None:
            raise ValueError("Input frame cannot be empty")
        results = self.model.predict(
            frame, conf=self.confidence_threshold, verbose=False
        )
        events = []
        for result in results:
            if result.boxes is None:
                continue
            for box in result.boxes:
                label = self.LABELS.get(str(result.names[int(box.cls.item())]).lower())
                if label:
                    events.append(
                        {
                            "emergency_type": label,
                            "confidence": round(float(box.conf.item()), 4),
                            "bbox": [int(v) for v in box.xyxy[0].tolist()],
                            "priority": "high",
                        }
                    )
        return events

    @staticmethod
    def has_emergency(detections):
        return bool(detections)

    @staticmethod
    def get_priority_level(detections):
        return "high" if detections else "normal"
