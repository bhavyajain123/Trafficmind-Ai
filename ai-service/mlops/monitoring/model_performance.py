import numpy as np

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)


class ModelPerformanceMonitor:

    def evaluate(self, actual, predicted):

        actual = np.asarray(actual, dtype=float)
        predicted = np.asarray(predicted, dtype=float)

        if len(actual) != len(predicted):
            raise ValueError("Input sizes do not match")

        if len(actual) == 0:
            raise ValueError("No evaluation data available")

        mae = mean_absolute_error(
            actual,
            predicted
        )

        rmse = np.sqrt(
            mean_squared_error(
                actual,
                predicted
            )
        )

        r2 = r2_score(
            actual,
            predicted
        ) if len(actual) >= 2 else None

        return {
            "mae": float(mae),
            "rmse": float(rmse),
            "r2": float(r2) if r2 is not None else None
        }

    def check_performance(
        self,
        metrics,
        max_mae
    ):

        return {
            "metrics": metrics,
            "performance_degraded": (
                metrics["mae"] > max_mae
            )
        }


if __name__ == "__main__":

    monitor = ModelPerformanceMonitor()

    actual = [100, 120, 130, 150, 170]
    predicted = [105, 118, 135, 145, 175]

    metrics = monitor.evaluate(
        actual,
        predicted
    )

    result = monitor.check_performance(
        metrics,
        max_mae=10
    )

    print(result)