from collections import deque
from statistics import mean


class CongestionForecaster:
    def __init__(self, history_size=60):
        self.history = deque(maxlen=history_size)

    def add_observation(self, vehicle_count):
        value = float(vehicle_count)
        if value < 0:
            raise ValueError("Vehicle count cannot be negative")
        self.history.append(value)

    def forecast(self, horizon=5):
        if not self.history:
            raise ValueError("Traffic history is empty")
        if horizon <= 0:
            raise ValueError("Forecast horizon must be positive")
        values = list(self.history)
        recent = values[-min(5, len(values)) :]
        baseline = mean(recent)
        trend = (values[-1] - values[0]) / (len(values) - 1) if len(values) > 1 else 0
        forecasts = [
            {
                "step": step,
                "predicted_vehicles": round(max(0, baseline + trend * step), 2),
            }
            for step in range(1, horizon + 1)
        ]
        return {"forecast_method": "moving_average_trend", "forecast": forecasts}

    def reset(self):
        self.history.clear()
