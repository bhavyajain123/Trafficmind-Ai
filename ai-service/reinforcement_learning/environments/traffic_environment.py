import gymnasium as gym
from gymnasium import spaces
import numpy as np


class TrafficEnvironment(gym.Env):

    def __init__(self, max_steps=1000):

        super().__init__()

        self.max_steps = max_steps
        self.current_step = 0

        # Actions: 0, 1, 2, 3 represent signal phases
        self.action_space = spaces.Discrete(4)

        # State: queue, waiting time, vehicle count,
        # current phase, emergency vehicle indicator
        self.observation_space = spaces.Box(
            low=0,
            high=10000,
            shape=(5,),
            dtype=np.float32
        )

        self.queue_length = 0
        self.waiting_time = 0
        self.vehicle_count = 0
        self.current_phase = 0
        self.emergency_vehicle = 0

    def _get_observation(self):

        return np.array([
            self.queue_length,
            self.waiting_time,
            self.vehicle_count,
            self.current_phase,
            self.emergency_vehicle
        ], dtype=np.float32)

    def reset(self, seed=None, options=None):

        super().reset(seed=seed)

        self.current_step = 0
        self.queue_length = 10
        self.waiting_time = 0
        self.vehicle_count = 20
        self.current_phase = 0
        self.emergency_vehicle = 0

        return self._get_observation(), {}

    def step(self, action):

        if not self.action_space.contains(action):
            raise ValueError("Invalid traffic signal action.")

        self.current_phase = int(action)

        # Simple simulated traffic update.
        # Replace this logic with real traffic simulator data.
        arrivals = self.np_random.integers(0, 5)
        departures = self.np_random.integers(1, 6)

        self.vehicle_count = max(
            0,
            self.vehicle_count + arrivals - departures
        )

        self.queue_length = max(
            0,
            self.queue_length + arrivals - departures
        )

        self.waiting_time += self.queue_length

        self.emergency_vehicle = int(
            self.np_random.random() < 0.02
        )

        reward = -(
            self.queue_length * 0.5
            + self.waiting_time * 0.01
        )

        self.current_step += 1

        terminated = False
        truncated = self.current_step >= self.max_steps

        info = {
            "queue_length": self.queue_length,
            "waiting_time": self.waiting_time,
            "vehicle_count": self.vehicle_count,
            "signal_phase": self.current_phase
        }

        return (
            self._get_observation(),
            float(reward),
            terminated,
            truncated,
            info
        )