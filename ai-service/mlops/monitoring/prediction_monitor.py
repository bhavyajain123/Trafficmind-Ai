import json
import os
from datetime import datetime


class PredictionMonitor:

    def __init__(
        self,
        log_path="ml/artifacts/metrics/predictions.jsonl"
    ):

        self.log_path = log_path

        os.makedirs(
            os.path.dirname(log_path) or ".",
            exist_ok=True
        )

    def log_prediction(
        self,
        prediction,
        model_name,
        request_id=None
    ):

        record = {
            "request_id": request_id,
            "model_name": model_name,
            "prediction": prediction,
            "timestamp": datetime.now().isoformat()
        }

        with open(
            self.log_path,
            "a"
        ) as file:

            file.write(
                json.dumps(record) + "\n"
            )

        return record

    def check_prediction(
        self,
        prediction,
        minimum,
        maximum
    ):

        is_valid = (
            minimum <= prediction <= maximum
        )

        return {
            "prediction": prediction,
            "valid": is_valid,
            "alert": not is_valid
        }

    def read_predictions(self):

        records = []

        if not os.path.exists(self.log_path):
            return records

        with open(self.log_path, "r") as file:

            for line in file:

                if line.strip():
                    records.append(
                        json.loads(line)
                    )

        return records


if __name__ == "__main__":

    monitor = PredictionMonitor()

    monitor.log_prediction(
        prediction=125,
        model_name="traffic_xgboost",
        request_id="request_001"
    )

    print(
        monitor.check_prediction(
            prediction=125,
            minimum=0,
            maximum=1000
        )
    )

    print(
        monitor.read_predictions()
    )