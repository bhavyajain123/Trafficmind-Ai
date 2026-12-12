class SimulationRunner:

    def __init__(self, traci):
        self.traci = traci

    def run(
        self,
        max_steps=1000,
        callback=None,
        stop_when_empty=True
    ):

        steps = 0

        while steps < max_steps:

            self.traci.simulationStep()

            steps += 1

            if callback is not None:
                callback(steps, self.traci)

            if stop_when_empty:

                remaining = (
                    self.traci.simulation.getMinExpectedNumber()
                )

                if remaining == 0:
                    break

        return {
            "total_steps": steps,
            "remaining_vehicles": (
                self.traci.simulation.getMinExpectedNumber()
            )
        }