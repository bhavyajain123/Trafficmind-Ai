import numpy as np


class PolicyComparison:

    def __init__(self, env):

        self.env = env

    def evaluate_policy(
        self,
        policy,
        episodes=10,
        max_steps=500
    ):

        rewards = []
        waiting_times = []
        queue_lengths = []

        for episode in range(episodes):

            if hasattr(policy, "reset"):
                policy.reset()

            state, info = self.env.reset()

            total_reward = 0
            total_waiting = 0
            total_queue = 0

            for step in range(max_steps):

                action = policy.select_action(state)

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

            rewards.append(total_reward)
            waiting_times.append(total_waiting)
            queue_lengths.append(total_queue)

        return {
            "average_reward": float(np.mean(rewards)),
            "average_waiting_time": float(np.mean(waiting_times)),
            "average_queue_length": float(np.mean(queue_lengths))
        }

    def compare(self, policies, episodes=10, max_steps=500):

        results = {}

        for name, policy in policies.items():

            results[name] = self.evaluate_policy(
                policy,
                episodes,
                max_steps
            )

        return results

    @staticmethod
    def get_best_policy(results):

        if not results:
            raise ValueError("No policy results available.")

        return max(
            results,
            key=lambda name: results[name]["average_reward"]
        )