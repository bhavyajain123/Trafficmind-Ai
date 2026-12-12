class TrafficStateAnalyzer:

    def analyze(self, state):

        vehicle_count = state.get("vehicle_count", 0)
        queue_length = state.get("queue_length", 0)
        waiting_time = state.get("waiting_time", 0)

        if (
            vehicle_count < 0
            or queue_length < 0
            or waiting_time < 0
        ):
            raise ValueError("Invalid traffic values")

        if queue_length >= 30 or waiting_time >= 120:
            congestion = "high"

        elif queue_length >= 10 or waiting_time >= 40:
            congestion = "medium"

        else:
            congestion = "low"

        return {
            "congestion_level": congestion,
            "vehicle_count": vehicle_count,
            "queue_length": queue_length,
            "waiting_time": waiting_time
        }

    def is_congested(self, state):

        result = self.analyze(state)

        return result["congestion_level"] == "high"