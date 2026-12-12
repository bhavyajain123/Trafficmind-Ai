class ProphetTrafficModel:
    def __init__(self, **params):
        try:
            from prophet import Prophet
        except ImportError as exc:
            raise ImportError("Install prophet to use ProphetTrafficModel") from exc
        self.model = Prophet(**params)
        self.fitted = False

    def fit(
        self, dataframe, timestamp_column="timestamp", target_column="vehicle_count"
    ):
        data = dataframe[[timestamp_column, target_column]].rename(
            columns={timestamp_column: "ds", target_column: "y"}
        )
        self.model.fit(data)
        self.fitted = True
        return self

    def predict(self, future_dates):
        if not self.fitted:
            raise RuntimeError("Model is not fitted")
        import pandas as pd

        frame = pd.DataFrame({"ds": pd.to_datetime(future_dates)})
        return self.model.predict(frame)[["ds", "yhat", "yhat_lower", "yhat_upper"]]
