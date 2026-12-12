import pytest
from unittest.mock import MagicMock

from app.emergency.emergency_classifier import EmergencyClassifier


@pytest.fixture
def classifier():
    mock_model = MagicMock()

    mock_model.predict.return_value = {
        "label": "ambulance",
        "confidence": 0.98
    }

    return EmergencyClassifier(model=mock_model)


def test_classifier_initialization(classifier):
    assert classifier is not None


def test_emergency_prediction(classifier):
    features = [1, 0, 1, 80]

    result = classifier.predict(features)

    assert result is not None


def test_emergency_confidence(classifier):
    features = [1, 0, 1, 80]

    result = classifier.predict(features)

    assert 0 <= result["confidence"] <= 1


def test_emergency_classification(classifier):
    features = [1, 0, 1, 80]

    result = classifier.predict(features)

    assert result["label"] in [
        "ambulance",
        "fire_truck",
        "police",
        "normal"
    ]


def test_invalid_input(classifier):
    with pytest.raises((ValueError, TypeError)):
        classifier.predict(None)