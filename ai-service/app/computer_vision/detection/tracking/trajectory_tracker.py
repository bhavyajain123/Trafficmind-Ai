from collections import defaultdict
from math import hypot


class TrajectoryTracker:
    def __init__(self, max_points=50):
        self.max_points = max_points
        self.history = defaultdict(list)

    def update(self, tracked_objects, timestamp=None):
        result = []
        for obj in tracked_objects:
            tid = obj.get("track_id", obj.get("track_id"))
            bbox = obj.get("bbox")
            if tid is None or not bbox:
                continue
            point = ((bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2)
            history = self.history[tid]
            history.append({"point": point, "timestamp": timestamp})
            del history[: -self.max_points]
            distance = (
                hypot(
                    point[0] - history[-2]["point"][0],
                    point[1] - history[-2]["point"][1],
                )
                if len(history) > 1
                else 0.0
            )
            result.append(
                {
                    "track_id": tid,
                    "center": point,
                    "trajectory_length": len(history),
                    "displacement_pixels": round(distance, 2),
                }
            )
        return result

    def get_trajectory(self, track_id):
        return [entry["point"] for entry in self.history.get(track_id, [])]

    def reset(self):
        self.history.clear()
