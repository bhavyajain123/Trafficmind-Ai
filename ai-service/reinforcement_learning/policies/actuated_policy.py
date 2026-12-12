import numpy as np


class ActuatedPolicy:

    def __init__(
            self,
            min_green=10,
            max_green=60,
            queue_threshold=5
    ):


        self.min_green=min_green
        self.max_green=max_green
        self.queue_threshold=queue_threshold

        self.current_phase=0
        self.timer=0

        def select_action(self,state):

            queues=np.asarray(state[:4])

            self.timer +=1

            if self.timer< self.min_green:
                return self.current_phase

            current_queue=queues[self.current_phase]



            if(
                current_queue <=self.queue_threshold
                or self.timer>=self.max_green
            ):

                self.current_phase=int(
                    np.argmax(queues)
                )


                self.timer=0


                return self.current_phase

            def reset(self):

                self.current_phase=0
                self.timer=0