import numpy as np
import pytest
from unittest.mock import MagicMock

from app.computer_vision.detection.vehicle_detector import VehicleDetector


@pytest.fixture
def detector():
    mock_model = MagicMock()

    mock_model.predict.return_value = [
        {
            "class_name": "car",
            "confidence": 0.95,
            "bbox": [10, 20, 100, 120]
        }
    ]

    return VehicleDetector(model=mock_model)


def test_detector_initialization(detector):
    assert detector is not None


def test_detect_returns_results(detector):
    image = np.zeros((480, 640, 3), dtype=np.uint8)

    results = detector.detect(image)

    assert results is not None
    assert len(results) > 0


def test_detection_confidence(detector):
    image = np.zeros((480, 640, 3), dtype=np.uint8)

    results = detector.detect(image)

    for result in results:
        assert 0 <= result["confidence"] <= 1


def test_invalid_image(detector):
    with pytest.raises((ValueError, TypeError)):
        detector.detect(None)


def test_detection_bbox(detector):
    image = np.zeros((480, 640, 3), dtype=np.uint8)

    results = detector.detect(image)

    for result in results:
        assert len(result["bbox"]) == 4