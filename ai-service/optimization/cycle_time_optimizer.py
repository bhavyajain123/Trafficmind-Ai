import numpy as np


class CycleTimeOptimizer:

    def __init__(
        self,
        min_cycle=40,
        max_cycle=180
    ):

        self.min_cycle = min_cycle
        self.max_cycle = max_cycle

    def optimize(
        self,
        total_queue,
        num_phases=4
    ):

        if num_phases <= 0:
            raise ValueError("Number of phases must be positive.")

        if total_queue < 0:
            raise ValueError("Queue cannot be negative.")

        # Increase cycle time with traffic demand.
        cycle_time = (
            self.min_cycle + total_queue * 2
        )

        cycle_time = int(
            np.clip(
                cycle_time,
                self.min_cycle,
                self.max_cycle
            )
        )

        green_time = cycle_time / num_phases

        return {
            "cycle_time": cycle_time,
            "green_time_per_phase": green_time,
            "num_phases": num_phases
        }

    def calculate_cycle_from_queues(self, queues):

        queues = np.asarray(
            queues, dtype=float
        )

        return self.optimize(
            total_queue=float(np.sum(queues)),
            num_phases=len(queues)
        )