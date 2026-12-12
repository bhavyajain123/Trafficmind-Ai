class RollingFeatureGenerator:
    def __init__(self, windows=(3, 6, 12), column="vehicle_count"):
        self.windows = tuple(sorted(set(int(w) for w in windows)))
        self.column = column

    def transform(self, dataframe):
        if self.column not in dataframe:
            raise ValueError(f"Missing column: {self.column}")
        df = dataframe.copy()
        for window in self.windows:
            df[f"{self.column}_rolling_mean_{window}"] = (
                df[self.column].shift(1).rolling(window, min_periods=1).mean()
            )
            df[f"{self.column}_rolling_std_{window}"] = (
                df[self.column].shift(1).rolling(window, min_periods=2).std().fillna(0)
            )
        return df
