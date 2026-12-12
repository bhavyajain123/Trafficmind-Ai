
class AccidentClassifier:

    def __init__(
        self,
        stopped_speed_threshold=1.0,
        minimum_stationary_frames=5
    ):
        self.stopped_speed_threshold = stopped_speed_threshold
        self.minimum_stationary_frames = minimum_stationary_frames

    def classify(self, vehicle_data):

        collision_detected = vehicle_data.get(
            "collision_detected", False
        )

        stationary_frames = vehicle_data.get(
            "stationary_frames", 0
        )

        speed = vehicle_data.get("speed", 0)

        abnormal_motion = vehicle_data.get(
            "abnormal_motion", False
        )

        if collision_detected:
            return "possible_collision"

        if (
            speed <= self.stopped_speed_threshold
            and stationary_frames >= self.minimum_stationary_frames
            and abnormal_motion
        ):
            return "possible_accident"

        if abnormal_motion:
            return "abnormal_motion"

        return "normal"

    def predict(self, vehicle_data):

        incident_type = self.classify(vehicle_data)

        return {
            "incident_type": incident_type,
            "is_incident": incident_type != "normal"
        }
