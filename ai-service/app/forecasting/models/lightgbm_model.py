class LightGBMTrafficModel:
    def __init__(self, **params):
        try:
            from lightgbm import LGBMRegressor
        except ImportError as exc:
            raise ImportError("Install lightgbm to use this model") from exc
        self.model = LGBMRegressor(
            **({"n_estimators": 300, "learning_rate": 0.04, "verbosity": -1} | params)
        )

    def fit(self, X, y):
        self.model.fit(X, y)
        return self

    def predict(self, X):
        return self.model.predict(X)

    def get_params(self):
        return self.model.get_params()
