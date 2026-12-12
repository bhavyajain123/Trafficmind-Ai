import math
from collections import defaultdict, deque


class AccidentDetector:
    def __init__(self, stationary_threshold: int = 30, history_size: int = 50):
        self.stationary_threshold = stationary_threshold
        self.history_size = history_size

        self.position_history = defaultdict(lambda: deque(maxlen=history_size))
        self.stationary_counts = defaultdict(int)

    @staticmethod
    def calculate_iou(box_a, box_b):

        ax1, ay1, ax2, ay2 = box_a
        bx1, by1, bx2, by2 = box_b

        x_left = max(ax1, bx1)
        y_top = max(ay1, by1)

        x_right = min(ax2, bx2)
        y_bottom = min(ay2, by2)

        intersection = max(0, x_right - x_left) * max(0, y_bottom - y_top)

        area_a = max(0, ax2 - ax1) * max(0, ay2 - ay1)

        area_b = max(0, bx2 - bx1) * max(0, by2 - by1)

        union = area_a + area_b - intersection

        if union == 0:
            return 0.0

        return intersection / union

    def detect_overlap_candidates(self, detections, iou_threshold=0.30):

        candidates = []

        for i in range(len(detections)):
            for j in range(i + 1, len(detections)):
                overlap = self.calculate_iou(
                    detections[i]["bbox"], detections[j]["bbox"]
                )

                if overlap >= iou_threshold:
                    candidates.append(
                        {
                            "vehicle_1": detections[i],
                            "vehicle_2": detections[j],
                            "overlap": round(overlap, 3),
                            "type": "overlapping_vehicles",
                            "status": "requires_review",
                        }
                    )

        return candidates

    def update_stationary_status(self, track_id: int, center: tuple[int, int]):

        history = self.position_history[track_id]

        if history:
            previous_x, previous_y = history[-1]

            distance = math.dist(center, (previous_x, previous_y))

            if distance < 3:
                self.stationary_counts[track_id] += 1
            else:
                self.stationary_counts[track_id] = 0

        history.append(center)

        is_stationary = self.stationary_counts[track_id] >= self.stationary_threshold

        return {
            "track_id": track_id,
            "stationary": is_stationary,
            "stationary_frames": self.stationary_counts[track_id],
        }

    def reset(self, track_id=None):

        if track_id is None:
            self.position_history.clear()
            self.stationary_counts.clear()
        else:
            self.position_history.pop(track_id, None)
            self.stationary_counts.pop(track_id, None)
