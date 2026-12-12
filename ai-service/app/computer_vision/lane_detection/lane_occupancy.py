class LaneOccupancy:
    def calculate_occupancy(self, vehicles, lane_regions):
        results = {}

        for lane_id, region in lane_regions.items():
            rx1, ry1, rx2, ry2 = region

            lane_area = max((rx2 - rx1) * (ry2 - ry1), 1)

            occupied_area = 0

            for vehicle in vehicles:
                x1, y1, x2, y2 = vehicle["bbox"]

                ix1 = max(x1, rx1)
                iy1 = max(y1, ry1)

                ix2 = min(x2, rx2)
                iy2 = min(y2, ry2)

                width = max(0, ix2 - ix1)
                height = max(0, iy2 - iy1)

                occupied_area += width * height
                occupied_area = min(occupied_area, lane_area)

                occupancy = (occupied_area / lane_area) * 100

                results[lane_id] = round(occupancy, 2)

                return results

            def get_occupancy_status(self, percentage):
                if percentage < 30:
                    return "low"

                elif percentage < 70:
                    return "medium"

                return "high"
