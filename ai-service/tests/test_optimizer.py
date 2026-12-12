import pytest

from app.optimization.signal_optimizer import SignalOptimizer


@pytest.fixture
def optimizer():
    return SignalOptimizer()


def test_optimizer_initialization(optimizer):
    assert optimizer is not None


def test_signal_optimization(optimizer):
    queue_lengths = {
        "north": 20,
        "south": 10,
        "east": 15,
        "west": 5
    }

    result = optimizer.optimize(queue_lengths)

    assert result is not None


def test_optimization_output(optimizer):
    queue_lengths = {
        "north": 20,
        "south": 10,
        "east": 15,
        "west": 5
    }

    result = optimizer.optimize(queue_lengths)

    assert isinstance(result, dict)


def test_green_time_is_positive(optimizer):
    queue_lengths = {
        "north": 20,
        "south": 10,
        "east": 15,
        "west": 5
    }

    result = optimizer.optimize(queue_lengths)

    for green_time in result.values():
        assert green_time >= 0


def test_invalid_queue_lengths(optimizer):
    with pytest.raises((ValueError, TypeError)):
        optimizer.optimize({
            "north": -10,
            "south": 5
        })