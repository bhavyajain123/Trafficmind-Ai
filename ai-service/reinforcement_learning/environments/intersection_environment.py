import numpy as np
from gymnasium import spaces

from app.reinforcement_learning.environments.traffic_environment import (
    TrafficEnvironment
)


class IntersectionEnvironment(TrafficEnvironment):

    def __init__(self, max_steps=1000, num_phases=4):

        super().__init__(max_steps=max_steps)

        self.num_phases = num_phases

        self.action_space = spaces.Discrete(
            self.num_phases
        )

        # Four incoming road directions:
        # North, South, East, West
        self.direction_queues = np.zeros(
            4,
            dtype=np.float32
        )

        self.observation_space = spaces.Box(
            low=0,
            high=10000,
            shape=(9,),
            dtype=np.float32
        )

    def _get_observation(self):

        return np.concatenate([
            self.direction_queues,
            np.array([
                self.waiting_time,
                self.vehicle_count,
                self.current_phase,
                self.emergency_vehicle,
                self.queue_length
            ], dtype=np.float32)
        ]).astype(np.float32)

    def reset(self, seed=None, options=None):

        super().reset(seed=seed)

        self.direction_queues = self.np_random.integers(
            0,
            10,
            size=4
        ).astype(np.float32)

        self.queue_length = float(
            np.sum(self.direction_queues)
        )

        return self._get_observation(), {}

    def step(self, action):

        if not self.action_space.contains(action):
            raise ValueError("Invalid intersection phase.")

        self.current_phase = int(action)

        arrivals = self.np_random.integers(
            0, 4, size=4
        )

        departures = self.np_random.integers(
            0, 5, size=4
        )

        # Simplified phase-to-direction mapping.
        active_direction = self.current_phase % 4

        for direction in range(4):

            if direction == active_direction:
                self.direction_queues[direction] = max(
                    0,
                    self.direction_queues[direction]
                    + arrivals[direction]
                    - departures[direction]
                )
            else:
                self.direction_queues[direction] += (
                    arrivals[direction]
                )

        self.queue_length = float(
            np.sum(self.direction_queues)
        )

        self.vehicle_count = self.queue_length

        self.waiting_time += self.queue_length

        self.emergency_vehicle = int(
            self.np_random.random() < 0.02
        )

        reward = -(
            self.queue_length
            + 0.1 * self.waiting_time
        )

        if self.emergency_vehicle:
            reward -= 10

        self.current_step += 1

        terminated = False
        truncated = self.current_step >= self.max_steps

        info = {
            "direction_queues": self.direction_queues.copy(),
            "queue_length": self.queue_length,
            "waiting_time": self.waiting_time,
            "signal_phase": self.current_phase
        }

        return (
            self._get_observation(),
            float(reward),
            terminated,
            truncated,
            info
        )