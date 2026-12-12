import numpy as np


class AgentEvaluator:

    def __init__(self, env, agent):

        self.env = env
        self.agent = agent

    def evaluate(self, episodes=10, max_steps=500):

        episode_rewards = []
        waiting_times = []
        queue_lengths = []

        for episode in range(episodes):

            state, info = self.env.reset()

            total_reward = 0
            total_waiting = 0
            total_queue = 0

            for step in range(max_steps):

                result = self.agent.select_action(state)

                # PPO/A2C return action, log probability and value.
                action = (
                    result[0]
                    if isinstance(result, tuple)
                    else result
                )

                next_state, reward, terminated, truncated, info = (
                    self.env.step(action)
                )

                total_reward += reward

                total_waiting += info.get(
                    "waiting_time", 0
                )

                total_queue += info.get(
                    "queue_length", 0
                )

                state = next_state

                if terminated or truncated:
                    break

            episode_rewards.append(total_reward)
            waiting_times.append(total_waiting)
            queue_lengths.append(total_queue)

        return {
            "average_reward": float(np.mean(episode_rewards)),
            "average_waiting_time": float(np.mean(waiting_times)),
            "average_queue_length": float(np.mean(queue_lengths)),
            "episode_rewards": episode_rewards
        }