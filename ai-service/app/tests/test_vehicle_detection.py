import pytest

from app.computer_vision.density.congestion_classifier import CongestionClassifier
from app.computer_vision.density.occupancy_estimator import OccupancyEstimator
from app.computer_vision.density.queue_length import QueueLengthEstimator
from app.computer_vision.detection.tracking.object_tracker import ObjectTracker


def test_congestion_classifier_boundaries():
    classifier = CongestionClassifier()
    assert classifier.classify(10) == "low"
    assert classifier.classify(30) == "moderate"
    assert classifier.classify(60) == "high"
    assert classifier.classify(90) == "severe"


def test_occupancy_estimator():
    result = OccupancyEstimator().estimate([{"vehicle_type": "car"}] * 5, capacity=10)
    assert result["occupancy_percent"] == 50.0


def test_queue_estimator_empty():
    assert QueueLengthEstimator().estimate([])["vehicle_count"] == 0


def test_tracker_assigns_ids():
    tracker = ObjectTracker()
    first = tracker.update([{"bbox": [0, 0, 10, 10]}])
    second = tracker.update([{"bbox": [2, 1, 12, 11]}])
    assert first[0]["track_id"] == second[0]["track_id"]
