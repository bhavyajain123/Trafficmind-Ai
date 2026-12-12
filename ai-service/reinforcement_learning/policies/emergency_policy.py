import numpy as np



class EmergencyPolicy:

    def __init__(
            self,
            normal_policy,
            emergency_priority=4
    ):


        self.normal_policy=normal_policy
        self.emeregency_priority=emergency_priority

        self.emergency_active=False
        self.emergency_phase=None


        def select_action(self,state,emergency_data=None):

            queues=np.asarray(state[:4])


            if emergency_data:
                self.emergency_active=True
                direction=emergency_data.get(
                    "direction"
                )

                if direction is not None:

                    self.emergency_phase=int(
                        direction
                    ) % 4

                else:

                    self.emergency_active=False
                    self.emergency_phase=None


                    if self.emergency_active:
                        return self.emergency_phase

                    return self.normal_policy.select_action(state)

                def reset(self):

                    self.emergency_active=False
                    self.emergency_phase=None

                    if hasattr(self.normal_policy,"reset"):
                        self.normal_policy.reset()