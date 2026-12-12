import time
import numpy as np


class InferenceLatencyMonitor:

    def __init__(self):

        self.latencies = []

    def measure(self, prediction_function, inputs):

        start_time = time.perf_counter()

        prediction = prediction_function(inputs)

        end_time = time.perf_counter()

        latency = (
            end_time - start_time
        ) * 1000

        self.latencies.append(latency)

        return prediction, latency

    def get_statistics(self):

        if not self.latencies:
            return {}

        values = np.asarray(
            self.latencies
        )

        return {
            "average_latency_ms": float(
                np.mean(values)
            ),
            "minimum_latency_ms": float(
                np.min(values)
            ),
            "maximum_latency_ms": float(
                np.max(values)
            ),
            "p95_latency_ms": float(
                np.percentile(values, 95)
            ),
            "total_requests": len(values)
        }

    def reset(self):

        self.latencies.clear()


if __name__ == "__main__":

    def sample_model(inputs):
        return [value * 2 for value in inputs]

    monitor = InferenceLatencyMonitor()

    prediction, latency = monitor.measure(
        sample_model,
        [10, 20, 30]
    )

    print("Prediction:", prediction)
    print("Latency:", latency, "ms")

    print(
        monitor.get_statistics()
    )