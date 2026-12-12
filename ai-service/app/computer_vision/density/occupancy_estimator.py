class OccupancyEstimator:
    """Estimates approximate occupancy from weighted detections and capacity."""

    WEIGHTS = {
        "car": 1.0,
        "motorcycle": 0.45,
        "bicycle": 0.3,
        "auto": 0.75,
        "bus": 2.2,
        "truck": 2.5,
        "person": 0.25,
    }

    def estimate(self, detections, capacity=40.0):
        if capacity <= 0:
            raise ValueError("capacity must be greater than zero")
        weighted = sum(
            self.WEIGHTS.get(
                str(
                    item.get("vehicle_type", item.get("class_name", "unknown"))
                ).lower(),
                1.0,
            )
            for item in detections
        )
        return {
            "weighted_vehicle_units": round(weighted, 2),
            "capacity_units": float(capacity),
            "occupancy_percent": round(min(100.0, weighted / capacity * 100), 2),
        }
