
from app.computer_vision.detection.yolo_detector import YOLODetector


class EmergencyVehicleDetector:

    EMERGENCY_LABELS = {
        "ambulance",
        "fire_truck",
        "fire truck",
        "police",
        "police_car",
        "police car",
        "emergency_vehicle",
    }

    def __init__(self, model_path="models/emergency_vehicle.pt"):
        self.detector = YOLODetector(
            model_path=model_path,
            confidence=0.50
        )

    def detect_emergency_vehicles(self, image):

        detections = self.detector.detect(image)

        emergency_vehicles = []

        for detection in detections:
            label = str(
                detection.get("class_name", "")
            ).lower().strip()

            if label in self.EMERGENCY_LABELS:
                detection["is_emergency"] = True
                emergency_vehicles.append(detection)

        return emergency_vehicles

    def get_emergency_summary(self, image):

        vehicles = self.detect_emergency_vehicles(image)

        counts = {}

        for vehicle in vehicles:
            label = vehicle["class_name"]
            counts[label] = counts.get(label, 0) + 1

        return {
            "total": len(vehicles),
            "counts": counts,
            "detections": vehicles,
        }
