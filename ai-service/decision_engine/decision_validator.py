class DecisionValidator:

    def __init__(
        self,
        min_green_time=10,
        max_green_time=90,
        max_phase=7
    ):
        self.min_green_time = min_green_time
        self.max_green_time = max_green_time
        self.max_phase = max_phase

    def validate(self, action, traffic_data=None):

        if not isinstance(action, dict):
            raise ValueError("Action must be a dictionary")

        if "phase" not in action:
            raise ValueError("Missing signal phase")

        if "green_time" not in action:
            raise ValueError("Missing green time")

        phase = action["phase"]
        green_time = action["green_time"]

        if isinstance(phase, bool) or not isinstance(phase, int):
            raise ValueError("Phase must be an integer")

        if isinstance(green_time, bool):
            raise ValueError("Invalid green time")

        try:
            green_time = float(green_time)
        except (ValueError, TypeError):
            raise ValueError("Green time must be numeric")

        if phase < 0 or phase > self.max_phase:
            raise ValueError("Invalid signal phase")

        if not self.min_green_time <= green_time <= self.max_green_time:
            raise ValueError("Green time outside allowed limits")

        validated_action = action.copy()
        validated_action["green_time"] = green_time

        return validated_action