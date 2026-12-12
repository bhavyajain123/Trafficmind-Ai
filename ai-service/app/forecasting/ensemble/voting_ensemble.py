import numpy as np


class VotingEnsemble:
    def __init__(self, models, weights=None):
        if not models:
            raise ValueError("At least one model is required")
        self.models = list(models)
        self.set_weights(weights if weights is not None else [1.0] * len(self.models))

    def set_weights(self, weights):
        values = np.asarray(weights, dtype=float)
        if len(values) != len(self.models):
            raise ValueError("Weights and models must have equal length")
        if np.any(values < 0) or values.sum() <= 0:
            raise ValueError("Weights must be non-negative with positive sum")
        self.weights = values / values.sum()

    def fit(self, X, y):
        for model in self.models:
            model.fit(X, y)
        return self

    def predict(self, X):
        predictions = [
            np.asarray(model.predict(X), dtype=float).reshape(-1)
            for model in self.models
        ]
        if len({len(p) for p in predictions}) != 1:
            raise ValueError("All models must return equal-length predictions")
        return np.maximum(
            np.average(np.stack(predictions), axis=0, weights=self.weights), 0
        )

    def get_model_predictions(self, X):
        return {
            f"model_{i + 1}": model.predict(X) for i, model in enumerate(self.models)
        }

    def get_weights(self):
        return self.weights.tolist()
