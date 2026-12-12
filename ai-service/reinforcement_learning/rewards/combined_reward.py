from app.reinforcement_learning.rewards.waiting_time_reward import (
    WaitingTimeReward
)

from app.reinforcement_learning.rewards.queue_length_reward import (
    QueueLengthReward
)

from app.reinforcement_learning.rewards.throughput_reward import (
    ThroughputReward
)

from app.reinforcement_learning.rewards.emergency_reward import (
    EmergencyReward
)


class CombinedReward:

    def __init__(
        self,
        waiting_weight=0.25,
        queue_weight=0.35,
        throughput_weight=0.25,
        emergency_weight=0.15
    ):

        self.waiting_weight = waiting_weight
        self.queue_weight = queue_weight
        self.throughput_weight = throughput_weight
        self.emergency_weight = emergency_weight

        self.waiting_reward = WaitingTimeReward()
        self.queue_reward = QueueLengthReward()
        self.throughput_reward = ThroughputReward()
        self.emergency_reward = EmergencyReward()

    def calculate(self, state):

        waiting = self.waiting_reward.calculate(
            state.get("waiting_time", 0)
        )

        queue = self.queue_reward.calculate(
            state.get("queue_lengths", [])
        )

        throughput = self.throughput_reward.calculate(
            state.get("vehicles_passed", 0)
        )

        emergency = self.emergency_reward.calculate_from_state(
            state
        )

        total_reward = (
            self.waiting_weight * waiting
            + self.queue_weight * queue
            + self.throughput_weight * throughput
            + self.emergency_weight * emergency
        )

        return float(total_reward)

    def get_reward_details(self, state):

        return {
            "waiting_reward": self.waiting_reward.calculate(
                state.get("waiting_time", 0)
            ),
            "queue_reward": self.queue_reward.calculate(
                state.get("queue_lengths", [])
            ),
            "throughput_reward": self.throughput_reward.calculate(
                state.get("vehicles_passed", 0)
            ),
            "emergency_reward": self.emergency_reward.calculate_from_state(
                state
            ),
            "total_reward": self.calculate(state)
        }