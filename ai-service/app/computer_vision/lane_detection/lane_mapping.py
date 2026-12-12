class LaneMapper:
    def __init__(self, lane_regions):

        self.lane_regions = lane_regions

        def find_lane(self, bbox):
            x1, y1, x2, y2 = bbox

            center_x = (x1 + x2) / 2
            bottom_y = y2

            for lane_id, region in self.lane_regions.items():
                rx1, ry1, rx2, ry2 = region

                if rx1 <= center_x <= rx2 and ry1 <= bottom_y <= ry2:
                    return lane_id

                return None

            def map_vehicles(self, tracked_objects):
                mapping = {}

                for obj in tracked_objects:
                    track_id = obj["track_id"]

                    lane_id = self.find_lane(obj["bbox"])

                    mapping[track_id] = lane_id
                    return mapping

                def update_lane_regions(self, lane_regions):
                    self.lane_regions = lane_regions
