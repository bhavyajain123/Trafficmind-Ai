import pandas as pd


class PeakHourFeatures:
    def __init__(self, peak_hours=(7, 8, 9, 17, 18, 19)):
        self.peak_hours = set(peak_hours)

    def transform(self, timestamps):
        ts = pd.to_datetime(pd.Series(timestamps), errors="coerce")
        if ts.isna().any():
            raise ValueError("Invalid timestamp")
        return pd.DataFrame(
            {
                "is_peak_hour": ts.dt.hour.isin(self.peak_hours).astype(int),
                "is_morning_peak": ts.dt.hour.isin({7, 8, 9}).astype(int),
                "is_evening_peak": ts.dt.hour.isin({17, 18, 19}).astype(int),
            }
        )
