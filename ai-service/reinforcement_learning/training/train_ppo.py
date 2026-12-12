from app.reinforcement_learning.environments.traffic_environment import (
    TrafficEnvironment
)

from app.reinforcement_learning.agents.ppo_agent import (
    PPOAgent
)


def train_ppo(
    episodes=500,
    max_steps=500,
    save_path="models/ppo_traffic.pth"
):

    env = TrafficEnvironment(max_steps=max_steps)

    agent = PPOAgent(
        state_size=env.observation_space.shape[0],
        action_size=env.action_space.n
    )

    episode_rewards = []

    for episode in range(episodes):

        state, info = env.reset()
        total_reward = 0

        for step in range(max_steps):

            action, log_prob, value = (
                agent.select_action(state)
            )

            next_state, reward, terminated, truncated, info = (
                env.step(action)
            )

            done = terminated or truncated

            agent.store_transition(
                state,
                action,
                reward,
                log_prob,
                value,
                done
            )

            state = next_state
            total_reward += reward

            if done:
                break

        loss = agent.train_step()

        episode_rewards.append(total_reward)

        print(
            f"Episode {episode + 1}/{episodes} | "
            f"Reward: {total_reward:.2f} | "
            f"Loss: {loss}"
        )

    agent.save(save_path)
    env.close()

    return agent, episode_rewards


if __name__ == "__main__":

    train_ppo()