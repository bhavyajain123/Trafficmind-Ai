import pandas as pd

from app.forecasting.evaluation.regression_metrics import (
    RegressionMetrics
)


class ForecastModelComparison:

    def __init__(self, metric="RMSE"):

        self.metric = metric

    def compare(self, models, X_test, y_test):

        results = []

        for model_name, model in models.items():

            predictions = model.predict(X_test)

            metrics = RegressionMetrics.calculate(
                y_test,
                predictions
            )

            results.append({
                "model": model_name,
                **metrics
            })

        comparison = pd.DataFrame(results)

        if self.metric not in comparison.columns:
            raise ValueError(
                f"Unknown metric: {self.metric}"
            )

        comparison = comparison.sort_values(
            by=self.metric,
            ascending=True
        ).reset_index(drop=True)

        comparison["rank"] = (
            comparison.index + 1
        )

        return comparison

    def get_best_model(self, models, X_test, y_test):

        comparison = self.compare(
            models,
            X_test,
            y_test
        )

        best_name = comparison.iloc[0]["model"]

        return {
            "best_model_name": best_name,
            "comparison": comparison
        }