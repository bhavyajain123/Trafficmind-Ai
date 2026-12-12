class SafetyConstraints:

    def __init__(
        self,
        min_green=10,
        max_green=60,
        yellow_time=3,
        all_red_time=2
    ):

        self.min_green = min_green
        self.max_green = max_green
        self.yellow_time = yellow_time
        self.all_red_time = all_red_time

    def validate_green_time(self, green_time):

        return (
            self.min_green
            <= green_time
            <= self.max_green
        )

    def enforce_green_time(self, green_time):

        return int(
            max(
                self.min_green,
                min(self.max_green, green_time)
            )
        )

    def get_transition_time(self):

        return (
            self.yellow_time
            + self.all_red_time
        )

    def validate_phase(self, phase, num_phases):

        return (
            isinstance(phase, int)
            and 0 <= phase < num_phases
        )

    def validate_signal_plan(
        self,
        phase,
        green_time,
        num_phases
    ):

        return {
            "phase_valid": self.validate_phase(
                phase, num_phases
            ),
            "green_time_valid": self.validate_green_time(
                green_time
            ),
            "transition_time": self.get_transition_time()
        }