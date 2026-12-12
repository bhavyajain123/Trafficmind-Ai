class WaitingTimeReward:

    def __init__(self, penalty_factor=0.1):

        self.penalty_factor = penalty_factor

    def calculate(self, waiting_time):

        reward = -(
            float(waiting_time) * self.penalty_factor
        )

        return reward

    def calculate_from_state(self, state):

        waiting_time = state.get(
            "waiting_time", 0
        )

        return self.calculate(waiting_time)