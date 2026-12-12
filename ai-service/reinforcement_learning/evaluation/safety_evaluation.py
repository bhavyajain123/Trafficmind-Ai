class SafetyEvaluator:

    def __init__(
        self,
        max_queue_threshold=100,
        max_waiting_threshold=300
    ):

        self.max_queue_threshold = max_queue_threshold
        self.max_waiting_threshold = max_waiting_threshold

        self.total_steps = 0
        self.invalid_actions = 0
        self.high_queue_steps = 0
        self.high_waiting_steps = 0
        self.emergency_priority_steps = 0

    def evaluate_step(
        self,
        action,
        action_space,
        info
    ):

        self.total_steps += 1

        action_valid = action_space.contains(action)

        if not action_valid:
            self.invalid_actions += 1

        queue_length = info.get(
            "queue_length", 0
        )

        waiting_time = info.get(
            "waiting_time", 0
        )

        if queue_length > self.max_queue_threshold:
            self.high_queue_steps += 1

        if waiting_time > self.max_waiting_threshold:
            self.high_waiting_steps += 1

        if info.get("emergency_priority_given", False):
            self.emergency_priority_steps += 1

        return {
            "action_valid": bool(action_valid),
            "queue_safe": (
                queue_length <= self.max_queue_threshold
            ),
            "waiting_time_safe": (
                waiting_time <= self.max_waiting_threshold
            )
        }

    def get_report(self):

        steps = max(self.total_steps, 1)

        return {
            "total_steps": self.total_steps,
            "invalid_actions": self.invalid_actions,
            "invalid_action_rate": (
                self.invalid_actions / steps
            ),
            "high_queue_steps": self.high_queue_steps,
            "high_waiting_steps": self.high_waiting_steps,
            "emergency_priority_steps": self.emergency_priority_steps,
            "basic_checks_passed": (
                self.invalid_actions == 0
                and self.high_queue_steps == 0
            )
        }

    def reset(self):

        self.total_steps = 0
        self.invalid_actions = 0
        self.high_queue_steps = 0
        self.high_waiting_steps = 0
        self.emergency_priority_steps = 0