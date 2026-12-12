class SignalAdapter:

    def __init__(self, traci):
        self.traci = traci

    def get_signal_ids(self):

        return self.traci.trafficlight.getIDList()

    def get_current_phase(self, signal_id):

        return self.traci.trafficlight.getPhase(
            signal_id
        )

    def set_phase(self, signal_id, phase):

        self.traci.trafficlight.setPhase(
            signal_id,
            int(phase)
        )

    def set_phase_duration(
        self,
        signal_id,
        duration
    ):

        if duration <= 0:
            raise ValueError("Duration must be positive")

        self.traci.trafficlight.setPhaseDuration(
            signal_id,
            float(duration)
        )

    def get_signal_state(self, signal_id):

        return self.traci.trafficlight.getRedYellowGreenState(
            signal_id
        )

    def set_signal_state(self, signal_id, state):

        self.traci.trafficlight.setRedYellowGreenState(
            signal_id,
            state
        )