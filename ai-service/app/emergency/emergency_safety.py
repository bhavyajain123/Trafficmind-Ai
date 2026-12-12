
class EmergencySafety:

    def __init__(
        self,
        min_green_time=10,
        max_green_time=60,
        yellow_time=3,
        all_red_time=2
    ):
        self.min_green_time = min_green_time
        self.max_green_time = max_green_time
        self.yellow_time = yellow_time
        self.all_red_time = all_red_time

    def validate_green_time(self, green_time):

        return (
            self.min_green_time
            <= green_time
            <= self.max_green_time
        )

    def validate_emergency_action(
        self,
        phase,
        green_time,
        num_phases
    ):

        errors = []

        if not isinstance(phase, int) or isinstance(phase, bool):
            errors.append("Signal phase must be an integer.")

        elif not 0 <= phase < num_phases:
            errors.append("Invalid signal phase.")

        if not self.validate_green_time(green_time):
            errors.append("Green time is outside allowed limits.")

        return {
            "safe": len(errors) == 0,
            "errors": errors,
            "yellow_time": self.yellow_time,
            "all_red_time": self.all_red_time
        }

    def get_transition_plan(self):

        return {
            "yellow_duration": self.yellow_time,
            "all_red_duration": self.all_red_time,
            "green_allowed": True
        }

    def check_pedestrian_clearance(
        self,
        pedestrians_present,
        crossing_completed
    ):

        if pedestrians_present and not crossing_completed:
            return False

        return True
