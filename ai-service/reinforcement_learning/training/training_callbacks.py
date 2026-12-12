import os
import json
import numpy as np


class TrainingCallbacks:

    def __init__(self, log_dir="training_logs"):

        self.log_dir = log_dir

        os.makedirs(
            self.log_dir,
            exist_ok=True
        )

        self.history = []

    def on_episode_end(
        self,
        episode,
        reward,
        loss=None,
        epsilon=None
    ):

        record = {
            "episode": int(episode),
            "reward": float(reward),
            "loss": (
                float(loss)
                if loss is not None else None
            ),
            "epsilon": (
                float(epsilon)
                if epsilon is not None else None
            )
        }

        self.history.append(record)

        print(
            f"Episode: {episode} | "
            f"Reward: {reward:.2f} | "
            f"Loss: {loss}"
        )

    def get_average_reward(self, last_n=10):

        if not self.history:
            return 0.0

        rewards = [
            item["reward"]
            for item in self.history[-last_n:]
        ]

        return float(np.mean(rewards))

    def save_logs(self, filename="training_history.json"):

        path = os.path.join(
            self.log_dir,
            filename
        )

        with open(path, "w") as file:

            json.dump(
                self.history,
                file,
                indent=4
            )

        return path