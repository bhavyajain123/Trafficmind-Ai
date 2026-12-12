
from app.computer_vision.detection.yolo_detector import YOLODetector


class HelmetDetector:
    HELMET_LABELS = {"helmet", "with_helmet"}
    NO_HELMET_LABELS = {"no_helmet", "without_helmet"}

    def __init__(self, model_path="models/helmet_detector.pt"):
        self.detector = YOLODetector(
            model_path=model_path,
            confidence=0.50
        )

    def detect_helmets(self, image):
        detections = self.detector.detect(image)
        results = []

        for detection in detections:
            label = detection["class_name"].lower().strip()

            if label in self.HELMET_LABELS:
                status = "helmet_detected"
            elif label in self.NO_HELMET_LABELS:
                status = "no_helmet_detected"
            else:
                continue

            results.append({
                "bbox": detection["bbox"],
                "confidence": detection["confidence"],
                "class_name": label,
                "helmet_status": status
            })

        return results

    def get_compliance_summary(self, image):
        detections = self.detect_helmets(image)

        helmet_count = sum(
            1 for item in detections
            if item["helmet_status"] == "helmet_detected"
        )

        no_helmet_count = sum(
            1 for item in detections
            if item["helmet_status"] == "no_helmet_detected"
        )

        total = helmet_count + no_helmet_count

        compliance = (
            (helmet_count / total) * 100
            if total > 0 else 0.0
        )

        return {
            "helmet_detected": helmet_count,
            "no_helmet_detected": no_helmet_count,
            "total": total,
            "compliance_percentage": round(compliance, 2)
        }
