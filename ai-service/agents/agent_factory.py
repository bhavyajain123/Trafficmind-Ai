from app.reinforcement_learning.agents.dqn_agent import (
    DQNAgent
)

from app.reinforcement_learning.agents.double_dqn_agent import (
    DoubleDQNAgent
)

from app.reinforcement_learning.agents.ppo_agent import (
    PPOAgent
)

from app.reinforcement_learning.agents.a2c_agent import (
    A2CAgent
)

from app.reinforcement_learning.agents.multi_agent import (
    MultiAgentController
)


class AgentFactory:

    @staticmethod
    def create_agent(
        algorithm,
        state_size,
        action_size,
        num_agents=None,
        **kwargs
    ):

        algorithm = algorithm.lower()

        if algorithm == "dqn":

            return DQNAgent(
                state_size,
                action_size,
                **kwargs
            )

        elif algorithm == "double_dqn":

            return DoubleDQNAgent(
                state_size,
                action_size,
                **kwargs
            )

        elif algorithm == "ppo":

            return PPOAgent(
                state_size,
                action_size,
                **kwargs
            )

        elif algorithm == "a2c":

            return A2CAgent(
                state_size,
                action_size,
                **kwargs
            )

        elif algorithm == "multi_agent":

            if num_agents is None:
                raise ValueError(
                    "num_agents is required for multi_agent."
                )

            return MultiAgentController(
                state_size=state_size,
                num_agents=num_agents,
                action_size=action_size,
                **kwargs
            )

        else:

            raise ValueError(
                f"Unsupported RL algorithm: {algorithm}"
            )