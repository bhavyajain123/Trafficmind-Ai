import gymnasium as gym
from gymnasium import spaces
import numpy as np


class MultiJunctionEnvironment(gym.Env):

    def __init__(
        self,
        num_junctions=4,
        num_phases=4,
        max_steps=1000
    ):

        super().__init__()

        self.num_junctions = num_junctions
        self.num_phases = num_phases
        self.max_steps = max_steps

        self.current_step = 0

        self.action_space = spaces.MultiDiscrete(
            [num_phases] * num_junctions
        )

        # Each junction has 4 queue values
        # and 1 waiting-time value.
        self.observation_space = spaces.Box(
            low=0,
            high=10000,
            shape=(num_junctions * 5,),
            dtype=np.float32
        )

        self.queues = np.zeros(
            (num_junctions, 4),
            dtype=np.float32
        )

        self.waiting_times = np.zeros(
            num_junctions,
            dtype=np.float32
        )

    def _get_observation(self):

        observation = np.concatenate([
            self.queues.flatten(),
            self.waiting_times
        ])

        return observation.astype(np.float32)

    def reset(self, seed=None, options=None):

        super().reset(seed=seed)

        self.current_step = 0

        self.queues = self.np_random.integers(
            0,
            10,
            size=(self.num_junctions, 4)
        ).astype(np.float32)

        self.waiting_times = np.zeros(
            self.num_junctions,
            dtype=np.float32
        )

        return self._get_observation(), {}

    def step(self, actions):

        actions = np.asarray(actions)

        if not self.action_space.contains(actions):
            raise ValueError("Invalid multi-junction actions.")

        rewards = []

        for junction in range(self.num_junctions):

            phase = int(actions[junction])

            active_direction = phase % 4

            arrivals = self.np_random.integers(
                0, 4, size=4
            )

            departures = self.np_random.integers(
                0, 5, size=4
            )

            for direction in range(4):

                if direction == active_direction:
                    self.queues[junction][direction] = max(
                        0,
                        self.queues[junction][direction]
                        + arrivals[direction]
                        - departures[direction]
                    )
                else:
                    self.queues[junction][direction] += (
                        arrivals[direction]
                    )

            total_queue = np.sum(
                self.queues[junction]
            )

            self.waiting_times[junction] += total_queue

            rewards.append(
                -(total_queue + 0.1 * self.waiting_times[junction])
            )

        self.current_step += 1

        reward = float(np.mean(rewards))

        terminated = False
        truncated = self.current_step >= self.max_steps

        info = {
            "junction_queues": self.queues.copy(),
            "waiting_times": self.waiting_times.copy()
        }

        return (
            self._get_observation(),
            reward,
            terminated,
            truncated,
            info
        )