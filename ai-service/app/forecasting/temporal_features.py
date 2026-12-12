import pandas as pd


class TemporalFeatureGenerator:
    def transform(self, timestamps):
        ts = pd.to_datetime(pd.Series(timestamps), errors="coerce")
        if ts.isna().any():
            raise ValueError("Invalid timestamp")
        hour = ts.dt.hour + ts.dt.minute / 60
        dow = ts.dt.dayofweek
        return pd.DataFrame(
            {
                "hour": ts.dt.hour,
                "minute": ts.dt.minute,
                "day_of_week": dow,
                "day_of_month": ts.dt.day,
                "month": ts.dt.month,
                "is_weekend": (dow >= 5).astype(int),
                "hour_sin": __import__("numpy").sin(
                    2 * __import__("numpy").pi * hour / 24
                ),
                "hour_cos": __import__("numpy").cos(
                    2 * __import__("numpy").pi * hour / 24
                ),
                "dow_sin": __import__("numpy").sin(
                    2 * __import__("numpy").pi * dow / 7
                ),
                "dow_cos": __import__("numpy").cos(
                    2 * __import__("numpy").pi * dow / 7
                ),
            }
        )
