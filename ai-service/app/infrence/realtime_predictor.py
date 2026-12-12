import time
import numpy as np
from collections import deque


class RealtimePredictor:
    """
    Performs real-time traffic forecasting using
    incoming traffic observations.
    """

    def __init__(
        self,
        model,
        window_size=10,
        prediction_interval=1
    ):

        if window_size <= 0:
            raise ValueError(
                "Window size must be positive"
            )

        self.model = model
        self.window_size = window_size

        self.prediction_interval = max(
            0,
            prediction_interval
        )

        self.history = deque(
            maxlen=window_size
        )

        self.last_prediction = None
        self.last_prediction_time = None

    def add_observation(self, observation):

        observation = np.asarray(
            observation,
            dtype=float
        )

        if observation.ndim != 1:
            raise ValueError(
                "Observation must be a one-dimensional feature vector"
            )

        if not np.isfinite(observation).all():
            raise ValueError(
                "Observation contains invalid values"
            )

        self.history.append(
            observation
        )

    def is_ready(self):

        return len(self.history) == self.window_size

    def predict(self):

        if not self.is_ready():
            raise RuntimeError(
                "Not enough observations for prediction"
            )

        current_time = time.time()

        if (
            self.last_prediction_time is not None
            and current_time - self.last_prediction_time
            < self.prediction_interval
        ):
            return self.last_prediction

        sequence = np.array(
            self.history,
            dtype=np.float32
        )

        # Shape: (1, timesteps, features)
        sequence = np.expand_dims(
            sequence,
            axis=0
        )

        prediction = self.model.predict(
            sequence
        )

        prediction = np.asarray(
            prediction,
            dtype=float
        ).reshape(-1)

        if len(prediction) == 0:
            raise ValueError(
                "Model returned no predictions"
            )

        result = max(
            0.0,
            float(prediction[0])
        )

        self.last_prediction = result
        self.last_prediction_time = current_time

        return result

    def process_observation(self, observation):

        self.add_observation(observation)

        if not self.is_ready():

            return {
                "ready": False,
                "observations_received": len(self.history),
                "required_observations": self.window_size
            }

        prediction = self.predict()

        return {
            "ready": True,
            "predicted_vehicle_count": prediction,
            "timestamp": time.time()
        }

    def reset(self):

        self.history.clear()

        self.last_prediction = None
        self.last_prediction_time = None