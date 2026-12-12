import numpy as np
import pytest
from unittest.mock import MagicMock

from app.services.forecasting_service import ForecastingService


@pytest.fixture
def forecaster():
    mock_model = MagicMock()

    mock_model.predict.return_value = np.array([120.0])

    return ForecastingService(model=mock_model)


def test_forecaster_initialization(forecaster):
    assert forecaster is not None


def test_forecast_returns_prediction(forecaster):
    features = [[10, 2, 1, 50]]

    prediction = forecaster.predict(features)

    assert prediction is not None


def test_forecast_is_numeric(forecaster):
    features = [[10, 2, 1, 50]]

    prediction = forecaster.predict(features)

    assert np.isfinite(
        np.asarray(prediction, dtype=float)
    ).all()


def test_forecast_not_negative(forecaster):
    features = [[10, 2, 1, 50]]

    prediction = forecaster.predict(features)

    assert np.all(
        np.asarray(prediction, dtype=float) >= 0
    )


def test_empty_input(forecaster):
    with pytest.raises((ValueError, TypeError)):
        forecaster.predict([])