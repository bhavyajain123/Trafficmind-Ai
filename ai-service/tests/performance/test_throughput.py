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


def test_single_request_throughput(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    start = time.perf_counter()

    for _ in range(100):
        pipeline.run(input_data)

    elapsed = time.perf_counter() - start

    throughput = 100 / max(elapsed, 1e-9)

    assert throughput > 0


def test_multiple_requests(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    results = []

    for _ in range(50):
        results.append(pipeline.run(input_data))

    assert len(results) == 50


def test_throughput_output(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    start = time.perf_counter()

    for _ in range(100):
        pipeline.run(input_data)

    elapsed = time.perf_counter() - start
    throughput = 100 / max(elapsed, 1e-9)

    assert throughput > 0


def test_all_requests_processed(pipeline):
    input_data = np.array([[10, 20, 30, 40]])

    successful_requests = 0

    for _ in range(100):
        result = pipeline.run(input_data)

        if result is not None:
            successful_requests += 1

    assert successful_requests == 100