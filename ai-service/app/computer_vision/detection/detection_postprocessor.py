class DetectionPostprocessor:
    def __init__(self, confidence_threshold=0.45, iou_threshold=0.50):
        self.confidence_threshold = float(confidence_threshold)
        self.iou_threshold = float(iou_threshold)

    @staticmethod
    def calculate_iou(box_a, box_b):
        x1 = max(box_a[0], box_b[0])
        y1 = max(box_a[1], box_b[1])
        x2 = min(box_a[2], box_b[2])
        y2 = min(box_a[3], box_b[3])
        intersection = max(0, x2 - x1) * max(0, y2 - y1)
        area_a = max(0, box_a[2] - box_a[0]) * max(0, box_a[3] - box_a[1])
        area_b = max(0, box_b[2] - box_b[0]) * max(0, box_b[3] - box_b[1])
        union = area_a + area_b - intersection
        return intersection / union if union > 0 else 0.0

    def remove_low_confidence(self, detections):
        return [
            d
            for d in detections
            if float(d.get("confidence", 0)) >= self.confidence_threshold
        ]

    def apply_nms(self, detections):
        filtered = sorted(
            self.remove_low_confidence(detections),
            key=lambda d: float(d.get("confidence", 0)),
            reverse=True,
        )
        selected = []
        while filtered:
            best = filtered.pop(0)
            selected.append(best)
            remaining = []
            for item in filtered:
                same_class = item.get(
                    "class_name", item.get("vehicle_type")
                ) == best.get("class_name", best.get("vehicle_type"))
                if not (
                    same_class
                    and self.calculate_iou(best["bbox"], item["bbox"])
                    > self.iou_threshold
                ):
                    remaining.append(item)
            filtered = remaining
        return selected

    def process(self, detections):
        return self.apply_nms(detections)
