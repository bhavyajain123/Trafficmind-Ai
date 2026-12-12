import numpy as np

from app.reinforcement_learning.agents.dqn_agent import (
    DQNAgent
)


class MultiAgentController:

    def __init__(
        self,
        state_size,
        num_agents,
        action_size,
        learning_rate=0.001
    ):

        self.num_agents = num_agents

        self.agents = [
            DQNAgent(
                state_size=state_size,
                action_size=action_size,
                learning_rate=learning_rate
            )
            for _ in range(num_agents)
        ]

    def select_actions(self, observations, training=True):

        observations = np.asarray(observations)

        if observations.ndim == 1:
            observations = np.tile(
                observations,
                (self.num_agents, 1)
            )

        if len(observations) != self.num_agents:
            raise ValueError(
                "One observation is required per agent."
            )

        actions = []

        for index, agent in enumerate(self.agents):

            action = agent.select_action(
                observations[index],
                training=training
            )

            actions.append(action)

        return np.asarray(actions, dtype=np.int64)

    def store_transitions(
        self,
        observations,
        actions,
        rewards,
        next_observations,
        terminated
    ):

        observations = np.asarray(observations)
        next_observations = np.asarray(next_observations)

        if observations.ndim == 1:
            observations = np.tile(
                observations,
                (self.num_agents, 1)
            )

        if next_observations.ndim == 1:
            next_observations = np.tile(
                next_observations,
                (self.num_agents, 1)
            )

        for index, agent in enumerate(self.agents):

            agent.store_transition(
                observations[index],
                actions[index],
                rewards[index],
                next_observations[index],
                terminated
            )

    def train_step(self):

        losses = []

        for agent in self.agents:

            loss = agent.train_step()

            if loss is not None:
                losses.append(loss)

        if not losses:
            return None

        return float(np.mean(losses))

    def save(self, directory):

        import os

        os.makedirs(directory, exist_ok=True)

        for index, agent in enumerate(self.agents):

            path = os.path.join(
                directory,
                f"junction_agent_{index}.pth"
            )

            agent.save(path)

    def load(self, directory):

        import os

        for index, agent in enumerate(self.agents):

            path = os.path.join(
                directory,
                f"junction_agent_{index}.pth"
            )

            if not os.path.exists(path):
                raise FileNotFoundError(path)

            agent.load(path)