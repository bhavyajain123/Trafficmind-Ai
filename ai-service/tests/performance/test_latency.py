import time
import pytest
import numpy as np
from unittest.mock import MagicMock

from ml.pipelines.inference_pipeline import InferencePipeline


@pytest.fixture
def pipeline():
    model = MagicMock()
    model.predict.return_value = np.array([100.0])

    return InferencePipeline(model=model)


def test_inference_latency(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    start = time.perf_counter()
    pipeline.run(input_data)
    latency = time.perf_counter() - start

    assert latency < 1.0


def test_average_latency(pipeline):
    input_data = np.array([[10, 20, 30, 40]])
    latencies = []

    for _ in range(100):
        start = time.perf_counter()
        pipeline.run(input_data)
        latencies.append(time.perf_counter() - start)

    average_latency = sum(latencies) / len(latencies)

    assert average_latency < 1.0


def test_p95_latency(pipeline):
    input_data = np.array([[10, 20, 30, 40]])
    latencies = []

    for _ in range(100):
        start = time.perf_counter()
        pipeline.run(input_data)
        latencies.append(time.perf_counter() - start)

    p95_latency = np.percentile(latencies, 95)

    assert p95_latency < 1.0


def test_latency_is_non_negative(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    start = time.perf_counter()
    pipeline.run(input_data)
    latency = time.perf_counter() - start

    assert latency >= 0