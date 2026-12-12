import pandas as pd


class TrafficDataCleaner:
    def clean(self, dataframe, timestamp_column="timestamp"):
        if dataframe is None or dataframe.empty:
            raise ValueError("Traffic dataframe is empty")
        df = dataframe.copy()
        if timestamp_column in df:
            df[timestamp_column] = pd.to_datetime(df[timestamp_column], errors="coerce")
            df = df.dropna(subset=[timestamp_column]).sort_values(timestamp_column)
        for col in df.select_dtypes(include="number").columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
            df[col] = df[col].replace([float("inf"), float("-inf")], pd.NA)
            df[col] = df[col].fillna(df[col].median())
        return df.drop_duplicates().reset_index(drop=True)
