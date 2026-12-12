import numpy as np


class GreenTimeOptimizer:

    def __init__(
        self,
        min_green=10,
        max_green=60
    ):

        self.min_green = min_green
        self.max_green = max_green

    def optimize(self, queue_lengths):

        queues = np.asarray(
            queue_lengths, dtype=float
        )

        if len(queues) == 0:
            raise ValueError("Queue data cannot be empty.")

        if np.any(queues < 0):
            raise ValueError("Queue lengths cannot be negative.")

        total_queue = np.sum(queues)

        if total_queue == 0:
            return [
                self.min_green
                for _ in queues
            ]

        available_time = (
            self.max_green - self.min_green
        )

        green_times = (
            self.min_green
            + (queues / total_queue) * available_time
        )

        return np.clip(
            green_times,
            self.min_green,
            self.max_green
        ).astype(int).tolist()

    def get_green_time(self, queue_length):

        green_time = (
            self.min_green + float(queue_length)
        )

        return int(
            np.clip(
                green_time,
                self.min_green,
                self.max_green
            )
        )