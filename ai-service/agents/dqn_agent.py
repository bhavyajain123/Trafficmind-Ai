import random
from collections import deque

import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim


class QNetwork(nn.Module):

    def __init__(self, state_size, action_size, hidden_size=128):

        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(state_size, hidden_size),
            nn.ReLU(),
            nn.Linear(hidden_size, hidden_size),
            nn.ReLU(),
            nn.Linear(hidden_size, action_size)
        )

    def forward(self, state):
        return self.network(state)


class DQNAgent:

    def __init__(
        self,
        state_size,
        action_size,
        learning_rate=0.001,
        gamma=0.99,
        epsilon=1.0,
        epsilon_min=0.05,
        epsilon_decay=0.995,
        batch_size=64,
        memory_size=10000,
        target_update=100
    ):

        self.state_size = state_size
        self.action_size = action_size

        self.gamma = gamma
        self.epsilon = epsilon
        self.epsilon_min = epsilon_min
        self.epsilon_decay = epsilon_decay

        self.batch_size = batch_size
        self.target_update = target_update
        self.train_steps = 0

        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.policy_net = QNetwork(
            state_size, action_size
        ).to(self.device)

        self.target_net = QNetwork(
            state_size, action_size
        ).to(self.device)

        self.update_target()

        self.optimizer = optim.Adam(
            self.policy_net.parameters(),
            lr=learning_rate
        )

        self.loss_function = nn.MSELoss()

        self.memory = deque(maxlen=memory_size)

    def select_action(self, state, training=True):

        if training and random.random() < self.epsilon:
            return random.randrange(self.action_size)

        state_tensor = torch.FloatTensor(
            np.asarray(state, dtype=np.float32)
        ).unsqueeze(0).to(self.device)

        with torch.no_grad():
            values = self.policy_net(state_tensor)

        return int(values.argmax(dim=1).item())

    def store_transition(
        self, state, action, reward,
        next_state, terminated
    ):

        self.memory.append((
            np.asarray(state, dtype=np.float32),
            int(action),
            float(reward),
            np.asarray(next_state, dtype=np.float32),
            float(terminated)
        ))

    def update_target(self):

        self.target_net.load_state_dict(
            self.policy_net.state_dict()
        )

    def train_step(self):

        if len(self.memory) < self.batch_size:
            return None

        batch = random.sample(
            self.memory,
            self.batch_size
        )

        states, actions, rewards, next_states, dones = zip(*batch)

        states = torch.FloatTensor(
            np.array(states)
        ).to(self.device)

        actions = torch.LongTensor(
            actions
        ).unsqueeze(1).to(self.device)

        rewards = torch.FloatTensor(
            rewards
        ).unsqueeze(1).to(self.device)

        next_states = torch.FloatTensor(
            np.array(next_states)
        ).to(self.device)

        dones = torch.FloatTensor(
            dones
        ).unsqueeze(1).to(self.device)

        current_q = self.policy_net(states).gather(
            1, actions
        )

        with torch.no_grad():
            next_q = self.target_net(
                next_states
            ).max(dim=1, keepdim=True)[0]

            target_q = rewards + (
                self.gamma * next_q * (1 - dones)
            )

        loss = self.loss_function(
            current_q, target_q
        )

        self.optimizer.zero_grad()
        loss.backward()

        nn.utils.clip_grad_norm_(
            self.policy_net.parameters(), 1.0
        )

        self.optimizer.step()

        self.train_steps += 1

        if self.train_steps % self.target_update == 0:
            self.update_target()

        self.epsilon = max(
            self.epsilon_min,
            self.epsilon * self.epsilon_decay
        )

        return float(loss.item())

    def save(self, path):

        torch.save({
            "policy_net": self.policy_net.state_dict(),
            "target_net": self.target_net.state_dict(),
            "epsilon": self.epsilon
        }, path)

    def load(self, path):

        checkpoint = torch.load(
            path,
            map_location=self.device
        )

        self.policy_net.load_state_dict(
            checkpoint["policy_net"]
        )

        self.target_net.load_state_dict(
            checkpoint["target_net"]
        )

        self.epsilon = checkpoint.get(
            "epsilon", self.epsilon
        )