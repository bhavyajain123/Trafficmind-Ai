class ActionSelector:

    def __init__(self, rl_agent=None, fallback_policy=None):
        self.rl_agent = rl_agent
        self.fallback_policy = fallback_policy

    def select_action(self, state):

        if self.rl_agent is not None:

            try:
                action = self.rl_agent.select_action(state)

                if action is not None:
                    return action

            except Exception as error:
                print(f"RL agent failed: {error}")

        if self.fallback_policy is not None:

            return self.fallback_policy.select_action(
                state
            )

        return {
            "phase": 0,
            "green_time": 30,
            "method": "default"
        }