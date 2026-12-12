import numpy as np

from app.reinforcement_learning.environments.traffic_environment import (
    TrafficEnvironment
)

from app.reinforcement_learning.agents.dqn_agent import (
    DQNAgent
)


def train_dqn(
    episodes=500,
    max_steps=500,
    save_path="models/dqn_traffic.pth"
):

    env = TrafficEnvironment(max_steps=max_steps)

    agent = DQNAgent(
        state_size=env.observation_space.shape[0],
        action_size=env.action_space.n
    )

    episode_rewards = []

    for episode in range(episodes):

        state, info = env.reset()
        total_reward = 0

        for step in range(max_steps):

            action = agent.select_action(state)

            next_state, reward, terminated, truncated, info = (
                env.step(action)
            )

            done = terminated or truncated

            agent.store_transition(
                state,
                action,
                reward,
                next_state,
                done
            )

            loss = agent.train_step()

            state = next_state
            total_reward += reward

            if done:
                break

        episode_rewards.append(total_reward)

        print(
            f"Episode {episode + 1}/{episodes} | "
            f"Reward: {total_reward:.2f} | "
            f"Epsilon: {agent.epsilon:.3f}"
        )

    agent.save(save_path)
    env.close()

    return agent, episode_rewards


if __name__ == "__main__":

    train_dqn()