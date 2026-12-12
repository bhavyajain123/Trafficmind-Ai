class DensityAnalyzer:
    def __init__(self, low=20, moderate=45, high=75):
        self.thresholds = {"low": low, "moderate": moderate, "high": high}

    def classify(self, density_percentage):
        value = float(density_percentage)
        if not 0 <= value <= 100:
            raise ValueError("Density percentage must be between 0 and 100")
        if value < self.thresholds["low"]:
            return "low"
        if value < self.thresholds["moderate"]:
            return "moderate"
        if value < self.thresholds["high"]:
            return "high"
        return "severe"

    def analyze(self, density_percentage):
        level = self.classify(density_percentage)
        return {
            "density_percentage": float(density_percentage),
            "traffic_level": level,
            "recommendation": self.get_recommendation(level),
        }

    @staticmethod
    def get_recommendation(level):
        return {
            "low": "Normal signal operation",
            "moderate": "Monitor traffic conditions",
            "high": "Consider adaptive signal timing",
            "severe": "Escalate to traffic control operator",
        }.get(level, "Review conditions")
