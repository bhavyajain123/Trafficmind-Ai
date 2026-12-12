class LaneAnalyzer:
    def __init__(self):

        self.lane_history = {}

    def analyze(self, lane_counts):

        results = {}

        for lane_id, count in lane_counts.items():
            if count <= 5:
                level = "low"

            elif count <= 15:
                level = "moderate"

            elif count <= 30:
                level = "high"

            else:
                level = "severe"

            results[lane_id] = {"vehicle_count": count, "traffic_level": level}

        self.lane_history.update(results)

        return {"lanes": results, "total_vehicles": sum(lane_counts.values())}
