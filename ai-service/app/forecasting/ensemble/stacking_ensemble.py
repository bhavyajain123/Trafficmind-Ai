import numpy as np
from sklearn.base import clone
from sklearn.linear_model import Ridge


class StackingEnsemble:
    """Simple stacking regressor; fit base estimators then a ridge meta-model."""

    def __init__(self, estimators, meta_estimator=None):
        if not estimators:
            raise ValueError("At least one estimator is required")
        self.estimators = [(name, clone(model)) for name, model in estimators]
        self.meta_estimator = meta_estimator or Ridge(alpha=1.0)
        self.is_fitted = False

    def fit(self, X, y):
        features = []
        for _, model in self.estimators:
            model.fit(X, y)
            features.append(np.asarray(model.predict(X)).reshape(-1, 1))
        self.meta_estimator.fit(np.hstack(features), y)
        self.is_fitted = True
        return self

    def predict(self, X):
        if not self.is_fitted:
            raise RuntimeError("StackingEnsemble has not been fitted")
        features = [
            np.asarray(model.predict(X)).reshape(-1, 1) for _, model in self.estimators
        ]
        return np.maximum(0, self.meta_estimator.predict(np.hstack(features)))
