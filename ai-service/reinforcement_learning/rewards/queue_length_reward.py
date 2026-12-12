import numpy as np


class QueueLengthReward:

    def __init__(self, penalty_factor=0.5):

        self.penalty_factor = penalty_factor

    def calculate(self, queue_lengths):

        queues = np.asarray(
            queue_lengths,
            dtype=float
        )

        total_queue = np.sum(queues)

        reward = -(
            total_queue * self.penalty_factor
        )

        return float(reward)

    def calculate_from_state(self, state):

        queues = state.get(
            "queue_lengths", []
        )

        return self.calculate(queues)