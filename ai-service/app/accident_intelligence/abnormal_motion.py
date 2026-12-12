
class AbnormalMotionDetector:

    def __init__(
        self,
        sudden_braking_threshold=-5.0,
        acceleration_threshold=4.0,
        direction_change_threshold=90
    ):
        self.sudden_braking_threshold = sudden_braking_threshold
        self.acceleration_threshold = acceleration_threshold
        self.direction_change_threshold = direction_change_threshold

    def detect(
        self,
        previous_speed,
        current_speed,
        previous_direction=None,
        current_direction=None
    ):
        speed_change = current_speed - previous_speed

        sudden_braking = (
            speed_change <= self.sudden_braking_threshold
        )

        rapid_acceleration = (
            speed_change >= self.acceleration_threshold
        )

        direction_change = False

        if (
            previous_direction is not None
            and current_direction is not None
        ):
            difference = (
                abs(current_direction - previous_direction) % 360
            )

            difference = min(difference, 360 - difference)

            direction_change = (
                difference >= self.direction_change_threshold
            )

        abnormal = (
            sudden_braking
            or rapid_acceleration
            or direction_change
        )

        return {
            "abnormal_motion": abnormal,
            "sudden_braking": sudden_braking,
            "rapid_acceleration": rapid_acceleration,
            "direction_change": direction_change,
            "speed_change": float(speed_change)
        }
