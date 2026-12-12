class OptimizationPipeline:

    def __init__(
        self,
        optimizer,
        validator=None
    ):

        self.optimizer = optimizer
        self.validator = validator

    def optimize(self, traffic_state):

        if not isinstance(traffic_state, dict):
            raise ValueError(
                "Traffic state must be a dictionary"
            )

        result = self.optimizer.optimize(
            traffic_state
        )

        if result is None:
            raise RuntimeError(
                "Optimizer returned no result"
            )

        if self.validator is not None:

            result = self.validator.validate(
                result,
                traffic_state
            )

        return result

    def optimize_multiple(self, traffic_states):

        results = []

        for state in traffic_states:

            results.append(
                self.optimize(state)
            )

        return results