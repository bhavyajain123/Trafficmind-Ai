class LaneCounter:
    def __init__(self):

        self.lane_counts = {}

    def count_vehicles(self, detections, lane_regions):

        counts = {lane_id: 0 for lane_id in lane_regions}

        for detection in detections:
            x1, y1, x2, y2 = detection["bbox"]

            center_x = (x1 + x2) // 2
            center_y = (y1 + y2) // 2

            for lane_id, region in lane_regions.items():
                x_min, y_min, x_max, y_max = region

                if x_min <= center_x <= x_max and y_min <= center_y <= y_max:
                    counts[lane_id] += 1
                    break

        self.lane_counts = counts

        return counts

    def get_busiest_lane(self):

        if not self.lane_counts:
            return None

        return max(self.lane_counts, key=self.lane_counts.get)

    def get_summary(self):

        return {
            "lane_counts": self.lane_counts,
            "total_vehicles": sum(self.lane_counts.values()),
            "busiest_lane": self.get_busiest_lane(),
        }
