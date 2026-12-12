import numpy as np


class QueueOptimizer:

    def __init__(self, max_green=60):

        self.max_green = max_green

    def calculate_queue_priority(self, queues):

        queues = np.asarray(
            queues, dtype=float
        )

        if np.any(queues < 0):
            raise ValueError("Queue cannot be negative.")

        total = np.sum(queues)

        if total == 0:
            return np.zeros_like(queues)

        return queues / total

    def optimize(self, queues):

        queues = np.asarray(
            queues, dtype=float
        )

        priorities = self.calculate_queue_priority(
            queues
        )

        selected_phase = (
            int(np.argmax(priorities))
            if len(priorities) else None
        )

        green_allocations = (
            priorities * self.max_green
        )

        return {
            "selected_phase": selected_phase,
            "priorities": priorities.tolist(),
            "green_allocations": green_allocations.tolist()
        }

    def total_queue(self, queues):

        return float(
            np.sum(np.asarray(queues, dtype=float))
        )