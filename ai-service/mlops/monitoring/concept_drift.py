import numpy as np
from sklearn.metrics import mean_absolute_error


class ConceptDriftMonitor:

    def __init__(
        self,
        threshold=0.2,
        min_samples=10
    ):

        self.threshold = threshold
        self.min_samples = min_samples

    def calculate_error(self, actual, predicted):

        actual = np.asarray(actual, dtype=float)
        predicted = np.asarray(predicted, dtype=float)

        if len(actual) != len(predicted):
            raise ValueError("Actual and predicted sizes differ")

        if len(actual) == 0:
            raise ValueError("No evaluation samples available")

        return float(
            mean_absolute_error(actual, predicted)
        )

    def detect_drift(
        self,
        reference_actual,
        reference_predicted,
        current_actual,
        current_predicted
    ):

        if len(reference_actual) < self.min_samples:
            raise ValueError("Not enough reference samples")

        if len(current_actual) < self.min_samples:
            raise ValueError("Not enough current samples")

        reference_error = self.calculate_error(
            reference_actual,
            reference_predicted
        )

        current_error = self.calculate_error(
            current_actual,
            current_predicted
        )

        change = current_error - reference_error

        drift_detected = (
            change > self.threshold
        )

        return {
            "reference_error": reference_error,
            "current_error": current_error,
            "error_change": float(change),
            "drift_detected": bool(drift_detected)
        }


if __name__ == "__main__":

    monitor = ConceptDriftMonitor(
        threshold=2.0
    )

    result = monitor.detect_drift(
        reference_actual=[100, 120, 130, 140, 150],
        reference_predicted=[102, 118, 128, 142, 149],
        current_actual=[110, 130, 140, 150, 160],
        current_predicted=[120, 145, 155, 165, 175]
    )

    print(result)