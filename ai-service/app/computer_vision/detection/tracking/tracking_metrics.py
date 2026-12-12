class TrackingMetrics:
    """
    Calculates basic object tracking statistics.
    """

    def __init__(self):
        self.seen_ids = set()
        self.total_frames = 0
        self.total_detections = 0

        def update(self, tracked_objects):

            self.total_frames += 1

            current_ids = {obj["track_id"] for obj in tracked_objects}

            self.seen_ids.update(current_ids)

            self.total_detections += len(tracked_objects)

            return self.calculate_metrics(tracked_objects)

        def calculate_metrics(self, tracked_objects):
            active_count = len(tracked_objects)

            average_confidence = 0.0
            if active_count > 0:
                average_confidence = (
                    sum(obj.get("confidence", 0.0) or 0.0 for obj in tracked_objects)
                    / active_count
                )

                return {
                    "active_objects": active_count,
                    "unique_objects": len(self.seen_ids),
                    "total_frames": self.total_frames,
                    "total_detections": self.total_detections,
                    "average_confidence": round(average_confidence, 3),
                }

            def reset(self):

                self.seen_ids.clear()
                self.total_frames = 0
                self.total_detections = 0
