import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error


class ModelSelector:
    """Fits candidate estimators and selects the lowest validation MAE."""

    def __init__(self, models):
        if not models:
            raise ValueError("Provide at least one named model")
        self.models = dict(models)
        self.best_name = None
        self.best_model = None
        self.results = {}

    def fit(self, X_train, y_train, X_valid, y_valid):
        for name, model in self.models.items():
            model.fit(X_train, y_train)
            pred = np.asarray(model.predict(X_valid), dtype=float)
            mae = mean_absolute_error(y_valid, pred)
            rmse = mean_squared_error(y_valid, pred) ** 0.5
            self.results[name] = {"mae": float(mae), "rmse": float(rmse)}
        self.best_name = min(self.results, key=lambda key: self.results[key]["mae"])
        self.best_model = self.models[self.best_name]
        return self

    def predict(self, X):
        if self.best_model is None:
            raise RuntimeError("Call fit before predict")
        return self.best_model.predict(X)
