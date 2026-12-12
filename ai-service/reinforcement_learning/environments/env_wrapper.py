import gymnasium as gym


class TrafficEnvironmentWrapper(gym.Wrapper):

    def __init__(self, env):

        super().__init__(env)

        self.episode_reward = 0.0
        self.episode_steps = 0

        self.total_episodes = 0

    def reset(self, **kwargs):

        observation, info = self.env.reset(**kwargs)

        self.episode_reward = 0.0
        self.episode_steps = 0

        return observation, info

    def step(self, action):

        observation, reward, terminated, truncated, info = (
            self.env.step(action)
        )

        self.episode_reward += float(reward)
        self.episode_steps += 1

        info = dict(info)

        info["episode_reward"] = self.episode_reward
        info["episode_steps"] = self.episode_steps

        if terminated or truncated:

            self.total_episodes += 1

            info["total_episodes"] = self.total_episodes

        return (
            observation,
            reward,
            terminated,
            truncated,
            info
        )