import torch

from app.reinforcement_learning.agents.dqn_agent import (
    DQNAgent
)


class DoubleDQNAgent(DQNAgent):

    def train_step(self):

        if len(self.memory) < self.batch_size:
            return None

        import random
        import numpy as np
        import torch.nn as nn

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

            # Policy network selects the next action.
            next_actions = self.policy_net(
                next_states
            ).argmax(dim=1, keepdim=True)

            # Target network evaluates that action.
            next_q = self.target_net(
                next_states
            ).gather(1, next_actions)

            target_q = rewards + (
                self.gamma * next_q * (1 - dones)
            )

        loss = nn.MSELoss()(
            current_q, target_q
        )

        self.optimizer.zero_grad()
        loss.backward()

        torch.nn.utils.clip_grad_norm_(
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