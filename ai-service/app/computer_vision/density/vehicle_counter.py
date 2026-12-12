from collections import Counter


class VehicleCounter:
    def __init__(self):
        self.seen_track_ids = set()

    def count_current_vehicles(self, tracked_objects):
        counts = Counter(
            obj.get("class_name", obj.get("vehicle_type", "unknown"))
            for obj in tracked_objects
        )
        return {"total": sum(counts.values()), "by_class": dict(counts)}

    def count_unique_vehicles(self, tracked_objects):
        for obj in tracked_objects:
            track_id = obj.get("track_id", obj.get("track_id"))
            if track_id is not None:
                self.seen_track_ids.add(track_id)
        return len(self.seen_track_ids)

    def get_vehicle_summary(self, tracked_objects):
        current = self.count_current_vehicles(tracked_objects)
        unique = self.count_unique_vehicles(tracked_objects)
        return {
            "current_vehicle_count": current["total"],
            "vehicle_classes": current["by_class"],
            "unique_vehicles_seen": unique,
        }

    def reset(self):
        self.seen_track_ids.clear()
