import pandas as pd

BASE_FEATURES = [
    "hour",
    "day_of_week",
    "is_weekend",
    "month",
    "vehicle_count",
    "average_speed",
    "occupancy",
    "previous_traffic",
]


class TrafficFeatureEngineer:
    def __init__(self, target_column="target_vehicle_count"):
        self.target_column = target_column

    def transform(self, dataframe):
        required = {"timestamp", "vehicle_count", "average_speed", "occupancy"}
        missing = required - set(dataframe.columns)
        if missing:
            raise ValueError(f"Missing required columns: {sorted(missing)}")
        df = dataframe.copy()
        df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
        if df["timestamp"].isna().any():
            raise ValueError("Invalid timestamps found")
        for col in ["vehicle_count", "average_speed", "occupancy"]:
            df[col] = pd.to_numeric(df[col], errors="coerce")
        if df[["vehicle_count", "average_speed", "occupancy"]].isna().any().any():
            raise ValueError("Traffic numeric columns contain invalid values")
        if (
            (df["vehicle_count"] < 0).any()
            or (df["average_speed"] < 0).any()
            or not df["occupancy"].between(0, 100).all()
        ):
            raise ValueError("Traffic values are outside valid ranges")
        df = df.sort_values("timestamp").reset_index(drop=True)
        ts = df["timestamp"]
        df["hour"] = ts.dt.hour
        df["day_of_week"] = ts.dt.dayofweek
        df["is_weekend"] = (ts.dt.dayofweek >= 5).astype(int)
        df["month"] = ts.dt.month
        df["previous_traffic"] = df["vehicle_count"].shift(1)
        return df.dropna(subset=["previous_traffic"]).reset_index(drop=True)

    def get_feature_columns(self):
        return BASE_FEATURES.copy()
