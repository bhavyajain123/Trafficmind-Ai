class EmergencyReward:

    def __init__(
        self,
        priority_reward=10.0,
        delay_penalty=5.0
    ):

        self.priority_reward = priority_reward
        self.delay_penalty = delay_penalty

    def calculate(
        self,
        emergency_detected,
        priority_given,
        waiting_time=0
    ):

        if not emergency_detected:
            return 0.0

        if priority_given:
            return float(self.priority_reward)

        penalty = (
            self.delay_penalty
            + float(waiting_time) * 0.1
        )

        return -float(penalty)

    def calculate_from_state(self, state):

        return self.calculate(
            emergency_detected=state.get(
                "emergency_detected", False
            ),
            priority_given=state.get(
                "priority_given", False
            ),
            waiting_time=state.get(
                "emergency_waiting_time", 0
            )
        )