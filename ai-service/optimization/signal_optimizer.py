import numpy as np


class SignalOptimizer:

    def __init__(self, min_green=10, max_green=60):

        self.min_green = min_green
        self.max_green = max_green

    def optimize(self, queue_lengths, waiting_times=None):

        queues = np.asarray(
            queue_lengths, dtype=float
        )

        if len(queues) == 0:
            raise ValueError("Queue data cannot be empty.")

        if waiting_times is None:
            waiting = np.zeros_like(queues)
        else:
            waiting = np.asarray(
                waiting_times, dtype=float
            )

        if len(waiting) != len(queues):
            raise ValueError("Queue and waiting data must match.")

        scores = queues + 0.2 * waiting

        best_phase = int(np.argmax(scores))

        total_score = np.sum(scores)

        if total_score <= 0:
            green_time = self.min_green
        else:
            green_time = (
                self.min_green
                + (scores[best_phase] / total_score)
                * (self.max_green - self.min_green)
            )

        green_time = int(
            np.clip(
                green_time,
                self.min_green,
                self.max_green
            )
        )

        return {
            "selected_phase": best_phase,
            "green_time": green_time,
            "phase_scores": scores.tolist()
        }