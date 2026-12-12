class XGBoostTrafficModel:
    def __init__(self, **params):
        try:
            from xgboost import XGBRegressor
        except ImportError as exc:
            raise ImportError("Install xgboost to use XGBoostTrafficModel") from exc
        defaults = {
            "n_estimators": 400,
            "max_depth": 6,
            "learning_rate": 0.04,
            "subsample": 0.85,
            "colsample_bytree": 0.85,
            "objective": "reg:squarederror",
            "random_state": 42,
            "n_jobs": -1,
        }
        defaults.update(params)
        self.model = XGBRegressor(**defaults)

    def fit(self, X, y):
        self.model.fit(X, y)
        return self

    def predict(self, X):
        return self.model.predict(X)

    @property
    def feature_importances_(self):
        return self.model.feature_importances_
