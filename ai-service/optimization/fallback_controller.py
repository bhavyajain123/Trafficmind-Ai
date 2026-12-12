class FallbackController:

    def __init__(
        self,
        default_phase=0,
        default_green_time=30
    ):

        self.default_phase = default_phase
        self.default_green_time = default_green_time

        self.last_safe_phase = default_phase

    def get_fallback_action(self):

        return {
            "phase": self.last_safe_phase,
            "green_time": self.default_green_time,
            "mode": "fallback"
        }

    def update_safe_phase(self, phase):

        if not isinstance(phase, int) or phase < 0:
            raise ValueError("Invalid safe phase.")

        self.last_safe_phase = phase

    def execute(self, optimizer, *args, **kwargs):

        try:

            result = optimizer.optimize(
                *args, **kwargs
            )

            phase = result.get("selected_phase")

            if phase is None or phase < 0:
                return self.get_fallback_action()

            self.update_safe_phase(int(phase))

            return {
                **result,
                "mode": "optimized"
            }

        except Exception:

            return self.get_fallback_action()