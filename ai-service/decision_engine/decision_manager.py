class DecisionManager:

    def __init__(
        self,
        state_builder,
        action_selector,
        decision_validator,
        decision_logger
    ):
        self.state_builder = state_builder
        self.action_selector = action_selector
        self.decision_validator = decision_validator
        self.decision_logger = decision_logger

    def make_decision(self, traffic_data):

        state = self.state_builder.build_state(
            traffic_data
        )

        action = self.action_selector.select_action(
            state
        )

        validated_action = self.decision_validator.validate(
            action,
            traffic_data
        )

        self.decision_logger.log_decision(
            state,
            validated_action
        )

        return validated_action