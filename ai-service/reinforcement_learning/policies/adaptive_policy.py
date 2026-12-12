import numpy as np


class AdaptivePolicy:

    def __init__(
        self,
        min_green=10,
        max_green=60
    ):

        self.min_green = min_green
        self.max_green = max_green
        self.current_phase = 0
        self.green_time = min_green
        self.timer = 0

    def calculate_green_time(self,queue_length):

        green_time=(
            self.min_green + queue_length*2
        )

        return int(
            np.clip(
                green_time,
                self.min_green,
                self.max_green
            )
        )

    def select_action(self,state):
        queues = np.asarray(state[:4])

        if self.timer >= self.green_time:
            self.current_phase = int(
                np.argmax(queues)
            )
            self.green_time = self.calculate_green_time(
                queues[self.current_phase]
            )
            self.timer = 0

        self.timer += 1
        return self.current_phase

    def reset(self):
        self.current_phase = 0
        self.green_time = self.min_green
        self.timer = 0