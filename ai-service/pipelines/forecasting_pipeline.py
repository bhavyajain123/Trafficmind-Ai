class ForecastingPipeline:

    def __init__(
        self,
        preprocessor,
        model
    ):

        self.preprocessor = preprocessor
        self.model = model

    def prepare_data(self, data):

        if self.preprocessor is None:
            return data

        return self.preprocessor.execute(data)

    def train(self, data, target):

        processed_data = self.prepare_data(data)

        if target not in processed_data.columns:
            raise ValueError(
                f"Target column not found: {target}"
            )

        X = processed_data.drop(columns=[target])
        y = processed_data[target]

        self.model.fit(X, y)

        return self.model

    def predict(self, data):

        processed_data = self.prepare_data(data)

        return self.model.predict(
            processed_data
        )