
import numpy as np


class TrafficAnomalyDetector:

    def __init__(self, threshold=2.5, window_size=20):
        self.threshold = threshold
        self.window_size = window_size
        self.history = []

    def detect(self, value):

        value = float(value)

        previous = np.asarray(self.history, dtype=float)

        self.history.append(value)

        if len(self.history) > self.window_size:
            self.history.pop(0)

        if len(previous) < 3:
            return {
                "is_anomaly": False,
                "score": 0.0,
                "value": value,
                "message": "Insufficient historical data"
            }

        mean = float(np.mean(previous))
        std = float(np.std(previous))

        if std < 1e-8:
         score = (
        0.0 if abs(value - mean) < 1e-8
        else self.threshold + 1.0
    )
        else:
            score = abs(value - mean) / std

        return {
            "is_anomaly": score > self.threshold,
            "score": float(score),
            "value": value,
            "baseline_mean": mean
        }

    def reset(self):
        self.history.clear()
