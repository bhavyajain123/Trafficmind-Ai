class SignalDecision:

    def __init__(
        self,
        min_green_time=10,
        max_green_time=90
    ):
        self.min_green_time = min_green_time
        self.max_green_time = max_green_time

    def create_decision(
        self,
        phase,
        green_time,
        signal_id=None
    ):

        green_time = max(
            self.min_green_time,
            min(green_time, self.max_green_time)
        )

        return {
            "signal_id": signal_id,
            "phase": int(phase),
            "green_time": float(green_time)
        }

    def extend_green_time(
        self,
        current_time,
        extension
    ):

        new_time = current_time + extension

        return max(
            self.min_green_time,
            min(new_time, self.max_green_time)
        )