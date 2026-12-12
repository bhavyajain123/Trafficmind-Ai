from app.computer_vision.detection.vehicle_detector import VehicleDetector


class YOLODetector:
    """Compatibility wrapper around VehicleDetector."""

    def __init__(self, model_path="yolo11n.pt", confidence=0.4):
        self.detector = VehicleDetector(model_path=model_path, confidence=confidence)

    def detect(self, frame):
        return self.detector.detect(frame)

    def annotate(self, frame, detections):
        return self.detector.annotate(frame, detections)
