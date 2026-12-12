import pytest

from app.computer_vision.tracking.object_tracker import ObjectTracker


@pytest.fixture
def tracker():
    return ObjectTracker()


def test_tracker_initialization(tracker):
    assert tracker is not None


def test_tracker_returns_tracks(tracker):
    detections = [
        {
            "bbox": [10, 20, 100, 120],
            "confidence": 0.95,
            "class_name": "car"
        }
    ]

    tracks = tracker.update(detections)

    assert tracks is not None
    assert len(tracks) > 0


def test_track_has_id(tracker):
    detections = [
        {
            "bbox": [10, 20, 100, 120],
            "confidence": 0.90,
            "class_name": "car"
        }
    ]

    tracks = tracker.update(detections)

    for track in tracks:
        assert "track_id" in track


def test_empty_detections(tracker):
    tracks = tracker.update([])

    assert tracks is not None
    assert isinstance(tracks, list)


def test_multiple_detections(tracker):
    detections = [
        {
            "bbox": [10, 20, 100, 120],
            "confidence": 0.95,
            "class_name": "car"
        },
        {
            "bbox": [150, 30, 250, 130],
            "confidence": 0.88,
            "class_name": "bus"
        }
    ]

    tracks = tracker.update(detections)

    assert len(tracks) >= 1