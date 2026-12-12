import numpy as np


class MultiIntersectionOptimizer:

    def __init__(self, num_intersections):

        self.num_intersections = num_intersections

    def optimize(self, intersection_queues):

        queues = np.asarray(
            intersection_queues,
            dtype=float
        )

        if queues.ndim != 2:
            raise ValueError(
                "Expected a 2D array of intersection queues."
            )

        if queues.shape[0] != self.num_intersections:
            raise ValueError(
                "Intersection count mismatch."
            )

        results = []

        for index, intersection in enumerate(queues):

            if len(intersection) == 0:
                raise ValueError("Intersection queue cannot be empty.")

            selected_phase = int(
                np.argmax(intersection)
            )

            results.append({
                "intersection_id": index,
                "selected_phase": selected_phase,
                "total_queue": float(
                    np.sum(intersection)
                ),
                "maximum_queue": float(
                    np.max(intersection)
                )
            })

        return results

    def get_network_queue(self, intersection_queues):

        queues = np.asarray(
            intersection_queues,
            dtype=float
        )

        return float(np.sum(queues))