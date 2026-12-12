class DensityCalculator:
    VEHICLE_WEIGHTS = {
        "car": 1.0,
        "motorcycle": 0.5,
        "bicycle": 0.3,
        "auto": 0.8,
        "bus": 2.5,
        "truck": 3.0,
    }

    def calculate(self, detections):
        counts = {}
        for item in detections:
            kind = item.get("vehicle_type", "unknown")
            counts[kind] = counts.get(kind, 0) + 1
        weighted = sum(self.VEHICLE_WEIGHTS.get(k, 1.0) * v for k, v in counts.items())
        return {
            "total_vehicles": len(detections),
            "weighted_density": round(weighted, 2),
            "vehicle_counts": counts,
        }

    def calculate_density_percentage(self, detections, capacity):
        if capacity <= 0:
            raise ValueError("Capacity must be positive")
        return round(
            min(100, self.calculate(detections)["weighted_density"] / capacity * 100), 2
        )
