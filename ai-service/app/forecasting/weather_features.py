import pandas as pd


class WeatherFeatureGenerator:
    """Join weather observations by timestamp; does not fetch external weather."""

    def transform(self, dataframe, weather_dataframe, timestamp_column="timestamp"):
        if (
            timestamp_column not in dataframe
            or timestamp_column not in weather_dataframe
        ):
            raise ValueError(f"Both dataframes require {timestamp_column}")
        left = dataframe.copy()
        right = weather_dataframe.copy()
        left[timestamp_column] = pd.to_datetime(left[timestamp_column], errors="coerce")
        right[timestamp_column] = pd.to_datetime(
            right[timestamp_column], errors="coerce"
        )
        if left[timestamp_column].isna().any() or right[timestamp_column].isna().any():
            raise ValueError("Invalid timestamps in weather join")
        return pd.merge_asof(
            left.sort_values(timestamp_column),
            right.sort_values(timestamp_column),
            on=timestamp_column,
            direction="nearest",
            tolerance=pd.Timedelta("30min"),
            suffixes=("", "_weather"),
        )
