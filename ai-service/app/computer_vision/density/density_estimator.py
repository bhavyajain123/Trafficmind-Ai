from app.computer_vision.density.congestion_classifier import CongestionClassifier
from app.computer_vision.density.occupancy_estimator import OccupancyEstimator
from app.computer_vision.density.queue_length import QueueLengthEstimator


class DensityEstimator:
    def __init__(self):
        self.occupancy = OccupancyEstimator()
        self.queue = QueueLengthEstimator()
        self.classifier = CongestionClassifier()

    def analyze(self, detections, capacity=40.0, lane_count=1):
        if capacity <= 0 or lane_count < 1:
            raise ValueError("capacity and lane_count must be positive")
        occupancy = self.occupancy.estimate(detections, capacity * lane_count)
        level = self.classifier.classify(occupancy["occupancy_percent"])
        return {
            "vehicle_count": len(detections),
            "occupancy": occupancy,
            "queue": self.queue.estimate(detections),
            "congestion_level": level,
            "recommendation": self.classifier.recommendation(level),
        }
