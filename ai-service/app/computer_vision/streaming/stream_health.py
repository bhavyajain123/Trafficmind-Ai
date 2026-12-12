import time


class StreamHealthMonitor:
    def __init__(self, stale_after=5):

        self.stale_after = stale_after
        self.camera_stats = {}

        def update(self, camera_id, frame_timestamp=None):

            if frame_timestamp is None:
                frame_timestamp = time.time()

                self.camera_stats[camera_id] = {
                    "last_frame_time": frame_timestamp,
                    "last_updated": time.time(),
                }

                def check_health(self, camera_id):

                    stats = self.camera_stats.get(camera_id)

                    if stats is None:
                        return {
                            "camera_id": camera_id,
                            "status": "unknown",
                            "healthy": False,
                        }

                    age = time.time() - stats["last_frame_time"]

                    healthy = 0 <= age <= self.stale_after

                    return {
                        "camera_id": camera_id,
                        "status": ("healthy" if healthy else "stale"),
                        "healthy": healthy,
                        "frame_age_seconds": round(age, 2),
                    }

                def check_all(self):

                    return {
                        camera_id: self.check_health(camera_id)
                        for camera_id in self.camera_stats
                    }

                def remove_camera(self, camera_id):
                    self.camera_stats.pop(camera_id, None)

                    def reset(self):
                        self.camera_stats.clear()
