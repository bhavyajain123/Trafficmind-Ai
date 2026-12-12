import pandas as pd


class LagFeatureGenerator:
    def __init__(self, lags=(1, 2, 3, 6, 12, 24), column="vehicle_count"):
        self.lags = tuple(sorted(set(int(x) for x in lags)))
        self.column = column

    def transform(self, dataframe):
        if self.column not in dataframe:
            raise ValueError(f"Missing column: {self.column}")
        df = dataframe.copy()
        for lag in self.lags:
            df[f"{self.column}_lag_{lag}"] = df[self.column].shift(lag)
        return df
