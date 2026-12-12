import numpy as np


class BatchPredictor:
    """
    Generates predictions for multiple traffic records
    in batches.
    """

    def __init__(self, model, batch_size=100):

        if batch_size <= 0:
            raise ValueError(
                "Batch size must be positive"
            )

        self.model = model
        self.batch_size = batch_size

    def predict(self, X):

        X = np.asarray(X)

        if len(X) == 0:
            return np.array([])

        results = []

        for start in range(
            0,
            len(X),
            self.batch_size
        ):

            end = start + self.batch_size

            batch = X[start:end]

            predictions = self.model.predict(
                batch
            )

            predictions = np.asarray(
                predictions,
                dtype=float
            ).reshape(-1)

            if len(predictions) != len(batch):
                raise ValueError(
                    "Model returned unexpected prediction count"
                )

            results.extend(
                np.maximum(predictions, 0).tolist()
            )

        return np.array(results)

    def predict_with_summary(self, X):

        predictions = self.predict(X)

        return {
            "predictions": predictions.tolist(),
            "total_records": len(predictions),
            "average": (
                float(np.mean(predictions))
                if len(predictions) else 0
            ),
            "maximum": (
                float(np.max(predictions))
                if len(predictions) else 0
            ),
            "minimum": (
                float(np.min(predictions))
                if len(predictions) else 0
            )
        }