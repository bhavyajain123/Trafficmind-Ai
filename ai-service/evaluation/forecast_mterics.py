import numpy as np


class ForecastMetrics:

    @staticmethod
    def calculate(actual, predicted):

        actual = np.asarray(actual, dtype=float).reshape(-1)
        predicted = np.asarray(predicted, dtype=float).reshape(-1)

        if len(actual) != len(predicted):
            raise ValueError("Input lengths must match.")

        if len(actual) == 0:
            raise ValueError("Input data cannot be empty.")

        error = actual - predicted

        mae = np.mean(np.abs(error))
        rmse = np.sqrt(np.mean(error ** 2))

        denominator = np.abs(actual) + np.abs(predicted)
        valid = denominator != 0

        if np.any(valid):
            smape = np.mean(
                2 * np.abs(error[valid]) / denominator[valid]
            ) * 100
        else:
            smape = 0.0

        total_actual = np.sum(np.abs(actual))

        if total_actual != 0:
            wape = (
                np.sum(np.abs(error)) / total_actual
            ) * 100
        else:
            wape = 0.0

        return {
            "MAE": float(mae),
            "RMSE": float(rmse),
            "SMAPE": float(smape),
            "WAPE": float(wape)
        }

    @staticmethod
    def mean_absolute_error(actual, predicted):

        return float(
            np.mean(
                np.abs(
                    np.asarray(actual) - np.asarray(predicted)
                )
            )
        )

    @staticmethod
    def root_mean_squared_error(actual, predicted):

        error = np.asarray(actual) - np.asarray(predicted)

        return float(np.sqrt(np.mean(error ** 2)))