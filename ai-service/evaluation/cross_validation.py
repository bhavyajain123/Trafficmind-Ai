import numpy as np
from sklearn.model_selection import TimeSeriesSplit
from sklearn.base import clone
from sklearn.metrics import mean_absolute_error, mean_squared_error


class TimeSeriesCrossValidator:

    def __init__(self, n_splits=5):

        self.n_splits = n_splits

    def evaluate(self, model, X, y):

        X = np.asarray(X)
        y = np.asarray(y)

        splitter = TimeSeriesSplit(
            n_splits=self.n_splits
        )

        results = []

        for fold, (train_index, test_index) in enumerate(
            splitter.split(X), start=1
        ):

            X_train = X[train_index]
            X_test = X[test_index]

            y_train = y[train_index]
            y_test = y[test_index]

            current_model = clone(model)

            current_model.fit(X_train, y_train)

            predictions = current_model.predict(X_test)

            mae = mean_absolute_error(
                y_test, predictions
            )

            rmse = np.sqrt(
                mean_squared_error(y_test, predictions)
            )

            results.append({
                "fold": fold,
                "MAE": float(mae),
                "RMSE": float(rmse)
            })

        return {
            "fold_results": results,
            "average_MAE": float(
                np.mean([item["MAE"] for item in results])
            ),
            "average_RMSE": float(
                np.mean([item["RMSE"] for item in results])
            )
        }