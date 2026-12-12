class StateBuilder:

    def build_state(self, traffic_data):

        state = {
            "vehicle_count": traffic_data.get(
                "vehicle_count", 0
            ),

            "queue_length": traffic_data.get(
                "queue_length", 0
            ),

            "waiting_time": traffic_data.get(
                "waiting_time", 0
            ),

            "average_speed": traffic_data.get(
                "average_speed", 0
            ),

            "emergency_vehicle": traffic_data.get(
                "emergency_vehicle", False
            ),

            "congestion_level": traffic_data.get(
                "congestion_level", "low"
            )
        }

        return state

    def validate_state(self, state):

        required_fields = [
            "vehicle_count",
            "queue_length",
            "waiting_time",
            "average_speed"
        ]

        for field in required_fields:

            if field not in state:
                return False

        return True