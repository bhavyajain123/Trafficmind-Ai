from sklearn.ensemble import RandomForestRegressor


class RandomForestTrafficModel:
    def __init__(self, **params):
        defaults = {
            "n_estimators": 250,
            "max_depth": 16,
            "min_samples_leaf": 2,
            "random_state": 42,
            "n_jobs": -1,
        }
        defaults.update(params)
        self.model = RandomForestRegressor(**defaults)

    def fit(self, X, y):
        self.model.fit(X, y)
        return self

    def predict(self, X):
        return self.model.predict(X)

    @property
    def feature_importances_(self):
        return self.model.feature_importances_
