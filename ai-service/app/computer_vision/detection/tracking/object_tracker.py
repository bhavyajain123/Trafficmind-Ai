from math import hypot


class ObjectTracker:
    """Lightweight centroid tracker for demo streams; use ByteTrack for production."""

    def __init__(self, max_distance=80.0, max_age=10):
        self.max_distance = float(max_distance)
        self.max_age = int(max_age)
        self.next_id = 1
        self.tracks = {}

    @staticmethod
    def _center(box):
        x1, y1, x2, y2 = map(float, box)
        return ((x1 + x2) / 2, (y1 + y2) / 2)

    def update(self, detections):
        for track in self.tracks.values():
            track["age"] += 1
        unmatched = set(self.tracks)
        output = []
        for det in detections:
            center = self._center(det["bbox"])
            best_id, best_dist = None, self.max_distance
            for tid in unmatched:
                dist = hypot(
                    center[0] - self.tracks[tid]["center"][0],
                    center[1] - self.tracks[tid]["center"][1],
                )
                if dist < best_dist:
                    best_id, best_dist = tid, dist
            if best_id is None:
                best_id = self.next_id
                self.next_id += 1
                self.tracks[best_id] = {"center": center, "age": 0}
            else:
                unmatched.discard(best_id)
                self.tracks[best_id] = {"center": center, "age": 0}
            item = dict(det)
            item["track_id"] = best_id
            output.append(item)
        self.tracks = {k: v for k, v in self.tracks.items() if v["age"] <= self.max_age}
        return output

    def reset(self):
        self.tracks.clear()
        self.next_id = 1
