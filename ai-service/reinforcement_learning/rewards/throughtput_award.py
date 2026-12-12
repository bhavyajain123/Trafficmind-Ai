class ThroughputReward:

    def __init__(self, reward_factor=1.0):

        self.reward_factor = reward_factor

    def calculate(self, vehicles_passed):

        return (
            float(vehicles_passed)
            * self.reward_factor
        )

    def calculate_from_state(self, state):

        vehicles_passed = state.get(
            "vehicles_passed", 0
        )

        return self.calculate(vehicles_passed)