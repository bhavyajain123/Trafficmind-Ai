import numpy as np
from sklearn.dummy import DummyRegressor


class BaselineTrafficModel:
    def __init__(self, strategy="mean"):

        self.model = DummyRegressor(strategy=strategy)
        self.is_trained = False

        def fit(self, X, y):
            self.model.fit(X, y)
            self.is_trained = True
            return self

        def predict(self, X):

            if not self.is_trained:
                raise RuntimeError("Model is not trained")
            return self.model.predict(X)

        def evaluate(self, X, y):
            predictions = self.predict(X)

            mae = np.mean(np.abs(np.asarray(y) - predictions))

            rmse = np.sqrt(np.mean((np.asarray(y) - predictions) ** 2))

            return
            {"mae": float(mae), "rmse": float(rmse)}
