import numpy as np


class PhaseOptimizer:

    def __init__(self, num_phases=4):

        self.num_phases = num_phases

    def optimize(self, phase_queues, waiting_times=None):

        queues = np.asarray(
            phase_queues, dtype=float
        )

        if len(queues) != self.num_phases:
            raise ValueError("Invalid number of phase queues.")

        if waiting_times is None:
            waiting = np.zeros_like(queues)
        else:
            waiting = np.asarray(
                waiting_times, dtype=float
            )

        if len(waiting) != self.num_phases:
            raise ValueError("Waiting time data mismatch.")

        scores = queues + 0.2 * waiting

        selected_phase = int(
            np.argmax(scores)
        )

        return {
            "selected_phase": selected_phase,
            "phase_scores": scores.tolist()
        }

    def rank_phases(self, phase_queues):

        queues = np.asarray(
            phase_queues, dtype=float
        )

        return np.argsort(
            queues
        )[::-1].tolist()