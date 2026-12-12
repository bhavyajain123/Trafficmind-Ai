import random
from collections import deque

import numpy as np


class ReplayBuffer:

    def __init__(self, capacity=10000):

        self.memory = deque(maxlen=capacity)

    def add(
        self,
        state,
        action,
        reward,
        next_state,
        done
    ):

        self.memory.append((
            np.asarray(state, dtype=np.float32),
            int(action),
            float(reward),
            np.asarray(next_state, dtype=np.float32),
            bool(done)
        ))

    def sample(self, batch_size):

        if len(self.memory) < batch_size:
            raise ValueError(
                "Not enough experiences in replay buffer."
            )

        batch = random.sample(
            self.memory,
            batch_size
        )

        states, actions, rewards, next_states, dones = zip(*batch)

        return {
            "states": np.asarray(states, dtype=np.float32),
            "actions": np.asarray(actions, dtype=np.int64),
            "rewards": np.asarray(rewards, dtype=np.float32),
            "next_states": np.asarray(next_states, dtype=np.float32),
            "dones": np.asarray(dones, dtype=np.float32)
        }

    def __len__(self):

        return len(self.memory)

    def clear(self):

        self.memory.clear()