import pandas as pd


class HolidayFeatures:
    def __init__(self, holidays=None):
        self.holidays = {pd.Timestamp(day).date() for day in (holidays or [])}

    def transform(self, timestamps):
        values = pd.to_datetime(pd.Series(timestamps), errors="coerce")
        if values.isna().any():
            raise ValueError("Invalid timestamp in holiday feature input")
        return pd.DataFrame(
            {
                "is_holiday": values.dt.date.isin(self.holidays).astype(int),
                "is_pre_holiday": (
                    values.dt.date.map(
                        lambda d: (d + pd.Timedelta(days=1)) in self.holidays
                    )
                ).astype(int),
            }
        )
