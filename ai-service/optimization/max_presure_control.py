import numpy as np


class MaxPressureController:

    def __init__(self, num_phases=4):

        self.num_phases = num_phases

    def calculate_pressure(
        self,
        incoming_queues,
        outgoing_queues
    ):

        incoming = np.asarray(
            incoming_queues, dtype=float
        )

        outgoing = np.asarray(
            outgoing_queues, dtype=float
        )

        if incoming.shape != outgoing.shape:
            raise ValueError(
                "Incoming and outgoing queue shapes must match."
            )

        return incoming - outgoing

    def optimize(
        self,
        incoming_queues,
        outgoing_queues
    ):

        pressure = self.calculate_pressure(
            incoming_queues,
            outgoing_queues
        )

        if len(pressure) != self.num_phases:
            raise ValueError("Invalid number of phases.")

        best_phase = int(
            np.argmax(pressure)
        )

        return {
            "selected_phase": best_phase,
            "maximum_pressure": float(
                pressure[best_phase]
            ),
            "phase_pressures": pressure.tolist()
        }