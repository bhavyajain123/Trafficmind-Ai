class PriorityManager:

    def get_priority(self, traffic_data):

        if traffic_data.get("emergency_vehicle", False):
            return 3

        if traffic_data.get("public_transport", False):
            return 2

        if traffic_data.get("high_congestion", False):
            return 1

        return 0

    def prioritize(self, traffic_lanes):

        return sorted(
            traffic_lanes,
            key=lambda lane: self.get_priority(lane),
            reverse=True
        )

    def get_highest_priority(self, traffic_lanes):

        if not traffic_lanes:
            return None

        prioritized = self.prioritize(traffic_lanes)

        return prioritized[0]