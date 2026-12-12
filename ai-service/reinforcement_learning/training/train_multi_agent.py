import numpy as np

from app.reinforcement_learning.environments.multi_junction_environment import (
    MultiJunctionEnvironment
)

from app.reinforcement_learning.agents.multi_agent import (
    MultiAgentController
)


def split_observations(observation, num_junctions):

    queues = observation[:num_junctions * 4].reshape(
        num_junctions, 4
    )

    waiting_times = observation[num_junctions * 4:]

    return np.column_stack([
        queues,
        waiting_times
    ]).astype(np.float32)


def train_multi_agent(
    episodes=500,
    num_junctions=4,
    max_steps=500,
    save_directory="models/multi_agent"
):

    env = MultiJunctionEnvironment(
        num_junctions=num_junctions,
        max_steps=max_steps
    )

    agent = MultiAgentController(
        state_size=5,
        num_agents=num_junctions,
        action_size=4
    )

    episode_rewards = []

    for episode in range(episodes):

        observation, info = env.reset()

        local_states = split_observations(
            observation,
            num_junctions
        )

        total_reward = 0

        for step in range(max_steps):

            actions = agent.select_actions(
                local_states
            )

            next_observation, reward, terminated, truncated, info = (
                env.step(actions)
            )

            next_states = split_observations(
                next_observation,
                num_junctions
            )

            done = terminated or truncated

            # Shared global reward is provided to each agent.
            rewards = np.full(
                num_junctions,
                reward,
                dtype=np.float32
            )

            agent.store_transitions(
                local_states,
                actions,
                rewards,
                next_states,
                done
            )

            agent.train_step()

            local_states = next_states
            total_reward += reward

            if done:
                break

        episode_rewards.append(total_reward)

        print(
            f"Episode {episode + 1}/{episodes} | "
            f"Reward: {total_reward:.2f}"
        )

    agent.save(save_directory)
    env.close()

    return agent, episode_rewards


if __name__ == "__main__":

    train_multi_agent()