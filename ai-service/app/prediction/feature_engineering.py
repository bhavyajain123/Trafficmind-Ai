import pandas as pd

FEATURE_COLUMNS = [
    "hour",
    "day_of_week",
    "is_weekend",
    "month",
    "vehicle_count",
    "average_speed",
    "occupancy",
    "previous_traffic",
]


class FeatureEngineer:
    def create_features(self, dataframe):
        required = ["timestamp", "vehicle_count", "average_speed", "occupancy"]
        missing = set(required) - set(dataframe.columns)
        if missing:
            raise ValueError(f"Missing columns: {sorted(missing)}")
        df = dataframe.copy()
        df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
        if df["timestamp"].isna().any():
            raise ValueError("Invalid timestamps found")
        for col in required[1:]:
            df[col] = pd.to_numeric(df[col], errors="coerce")
        if df[required[1:]].isna().any().any():
            raise ValueError("Invalid numeric traffic values")
        if (
            (df["vehicle_count"] < 0).any()
            or (df["average_speed"] < 0).any()
            or not df["occupancy"].between(0, 100).all()
        ):
            raise ValueError("Traffic values outside valid ranges")
        df = df.sort_values("timestamp").reset_index(drop=True)
        ts = df["timestamp"]
        df["hour"] = ts.dt.hour
        df["day_of_week"] = ts.dt.dayofweek
        df["is_weekend"] = (ts.dt.dayofweek >= 5).astype(int)
        df["month"] = ts.dt.month
        df["previous_traffic"] = df["vehicle_count"].shift(1)
        return df.dropna().reset_index(drop=True)

    @staticmethod
    def get_feature_columns():
        return FEATURE_COLUMNS.copy()
