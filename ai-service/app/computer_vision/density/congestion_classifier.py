class CongestionClassifier:
    """Rule-based baseline classifier; thresholds are configurable."""

    def __init__(self, low=20.0, moderate=45.0, high=75.0):
        if not (0 <= low < moderate < high <= 100):
            raise ValueError("Thresholds must be increasing values in [0, 100]")
        self.thresholds = {
            "low": float(low),
            "moderate": float(moderate),
            "high": float(high),
        }

    def classify(self, occupancy_percent):
        value = float(occupancy_percent)
        if not 0 <= value <= 100:
            raise ValueError("Occupancy must be between 0 and 100")
        if value < self.thresholds["low"]:
            return "low"
        if value < self.thresholds["moderate"]:
            return "moderate"
        if value < self.thresholds["high"]:
            return "high"
        return "severe"

    def recommendation(self, level):
        return {
            "low": "Maintain normal signal operation",
            "moderate": "Monitor queue growth",
            "high": "Consider an operator-reviewed adaptive plan",
            "severe": "Escalate to traffic control operator",
        }.get(level, "Review traffic conditions")
