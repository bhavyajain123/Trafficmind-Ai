import numpy as np


class ConvergenceAnalyzer:

    def __init__(self, window_size=20, tolerance=0.01):

        self.window_size = window_size
        self.tolerance = tolerance

    def moving_average(self, rewards):

        rewards = np.asarray(
            rewards,
            dtype=float
        )

        if len(rewards) < self.window_size:
            return np.array([])

        averages = []

        for index in range(
            len(rewards) - self.window_size + 1
        ):

            window = rewards[
                index:index + self.window_size
            ]

            averages.append(np.mean(window))

        return np.asarray(averages)

    def analyze(self, rewards):

        rewards = np.asarray(
            rewards,
            dtype=float
        )

        if len(rewards) == 0:
            raise ValueError("Reward history is empty.")

        averages = self.moving_average(rewards)

        if len(averages) < 2:

            return {
                "converged": False,
                "message": "Not enough episodes to analyze.",
                "moving_average": averages.tolist()
            }

        recent = averages[-self.window_size:]

        mean_reward = np.mean(recent)

        variation = np.std(recent)

        relative_variation = (
            variation / (abs(mean_reward) + 1e-8)
        )

        converged = (
            relative_variation <= self.tolerance
        )

        return {
            "converged": bool(converged),
            "mean_recent_reward": float(mean_reward),
            "reward_variation": float(variation),
            "relative_variation": float(relative_variation),
            "moving_average": averages.tolist()
        }

    def get_best_episode(self, rewards):

        rewards = np.asarray(rewards)

        if len(rewards) == 0:
            raise ValueError("Reward history is empty.")

        best_index = int(np.argmax(rewards))

        return {
            "episode": best_index + 1,
            "reward": float(rewards[best_index])
        }