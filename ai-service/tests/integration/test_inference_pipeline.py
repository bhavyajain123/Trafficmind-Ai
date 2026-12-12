import numpy as np
import pytest
from unittest.mock import MagicMock

from ml.pipelines.inference_pipeline import InferencePipeline


@pytest.fixture
def pipeline():
    mock_model = MagicMock()

    mock_model.predict.return_value = np.array([120.0])

    return InferencePipeline(model=mock_model)


def test_pipeline_initialization(pipeline):
    assert pipeline is not None


def test_pipeline_prediction(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    result = pipeline.run(input_data)

    assert result is not None


def test_pipeline_output_is_numeric(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    result = pipeline.run(input_data)

    assert np.isfinite(
        np.asarray(result, dtype=float)
    ).all()


def test_pipeline_empty_input(pipeline):
    with pytest.raises((ValueError, TypeError)):
        pipeline.run(None)


def test_pipeline_model_called(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    pipeline.run(input_data)

    pipeline.model.predict.assert_called_once()