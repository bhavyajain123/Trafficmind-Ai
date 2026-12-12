class QueueLengthEstimator:
    """Approximate queue length using bounding-box bottom edges in a lane ROI."""

    def estimate(self, detections, lane_id=None, pixels_per_vehicle=28.0):
        if pixels_per_vehicle <= 0:
            raise ValueError("pixels_per_vehicle must be positive")
        selected = [
            d for d in detections if lane_id is None or d.get("lane_id") == lane_id
        ]
        bottoms = []
        for item in selected:
            bbox = item.get("bbox")
            if bbox and len(bbox) == 4:
                bottoms.append(float(bbox[3]))
        if not bottoms:
            return {
                "vehicle_count": len(selected),
                "estimated_queue_pixels": 0.0,
                "estimated_queue_vehicles": len(selected),
            }
        queue_pixels = (
            max(bottoms) - min(bottoms) if len(bottoms) > 1 else pixels_per_vehicle
        )
        return {
            "vehicle_count": len(selected),
            "estimated_queue_pixels": round(queue_pixels, 2),
            "estimated_queue_vehicles": max(
                len(selected), round(queue_pixels / pixels_per_vehicle)
            ),
        }
