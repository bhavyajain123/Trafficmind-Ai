import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.distributions import Categorical


class ActorCritic(nn.Module):

    def __init__(self, state_size, action_size, hidden_size=128):

        super().__init__()

        self.shared = nn.Sequential(
            nn.Linear(state_size, hidden_size),
            nn.ReLU(),
            nn.Linear(hidden_size, hidden_size),
            nn.ReLU()
        )

        self.actor = nn.Linear(
            hidden_size, action_size
        )

        self.critic = nn.Linear(
            hidden_size, 1
        )

    def forward(self, state):

        features = self.shared(state)

        action_logits = self.actor(features)
        value = self.critic(features)

        return action_logits, value


class PPOAgent:

    def __init__(
        self,
        state_size,
        action_size,
        learning_rate=0.0003,
        gamma=0.99,
        clip_epsilon=0.2,
        update_epochs=10
    ):

        self.gamma = gamma
        self.clip_epsilon = clip_epsilon
        self.update_epochs = update_epochs

        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.network = ActorCritic(
            state_size, action_size
        ).to(self.device)

        self.optimizer = optim.Adam(
            self.network.parameters(),
            lr=learning_rate
        )

        self.memory = []

    def select_action(self, state):

        state = torch.FloatTensor(
            np.asarray(state, dtype=np.float32)
        ).unsqueeze(0).to(self.device)

        with torch.no_grad():

            logits, value = self.network(state)

            distribution = Categorical(
                logits=logits
            )

            action = distribution.sample()
            log_prob = distribution.log_prob(action)

        return (
            int(action.item()),
            float(log_prob.item()),
            float(value.item())
        )

    def store_transition(
        self,
        state,
        action,
        reward,
        log_prob,
        value,
        done
    ):

        self.memory.append({
            "state": np.asarray(state, dtype=np.float32),
            "action": int(action),
            "reward": float(reward),
            "log_prob": float(log_prob),
            "value": float(value),
            "done": float(done)
        })

    def train_step(self):

        if not self.memory:
            return None

        states = torch.FloatTensor(
            np.array([x["state"] for x in self.memory])
        ).to(self.device)

        actions = torch.LongTensor(
            [x["action"] for x in self.memory]
        ).to(self.device)

        old_log_probs = torch.FloatTensor(
            [x["log_prob"] for x in self.memory]
        ).to(self.device)

        rewards = [
            x["reward"] for x in self.memory
        ]

        values = [
            x["value"] for x in self.memory
        ]

        dones = [
            x["done"] for x in self.memory
        ]

        returns = []
        discounted_return = 0

        for reward, done in zip(
            reversed(rewards),
            reversed(dones)
        ):

            if done:
                discounted_return = 0

            discounted_return = (
                reward + self.gamma * discounted_return
            )

            returns.insert(0, discounted_return)

        returns = torch.FloatTensor(
            returns
        ).to(self.device)

        old_values = torch.FloatTensor(
            values
        ).to(self.device)

        advantages = returns - old_values

        if len(advantages) > 1:
            advantages = (
                advantages - advantages.mean()
            ) / (advantages.std(unbiased=False) + 1e-8)

        final_loss = 0.0

        for _ in range(self.update_epochs):

            logits, predicted_values = self.network(states)

            distribution = Categorical(
                logits=logits
            )

            new_log_probs = distribution.log_prob(
                actions
            )

            entropy = distribution.entropy().mean()

            ratio = torch.exp(
                new_log_probs - old_log_probs
            )

            unclipped = ratio * advantages

            clipped = torch.clamp(
                ratio,
                1 - self.clip_epsilon,
                1 + self.clip_epsilon
            ) * advantages

            actor_loss = -torch.min(
                unclipped, clipped
            ).mean()

            critic_loss = nn.functional.mse_loss(
                predicted_values.squeeze(-1),
                returns
            )

            loss = (
                actor_loss
                + 0.5 * critic_loss
                - 0.01 * entropy
            )

            self.optimizer.zero_grad()
            loss.backward()

            nn.utils.clip_grad_norm_(
                self.network.parameters(), 0.5
            )

            self.optimizer.step()

            final_loss = float(loss.item())

        self.memory.clear()

        return final_loss

    def save(self, path):

        torch.save(
            self.network.state_dict(),
            path
        )

    def load(self, path):

        self.network.load_state_dict(
            torch.load(path, map_location=self.device)
        )