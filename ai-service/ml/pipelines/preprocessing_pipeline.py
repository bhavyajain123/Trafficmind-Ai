class PreprocessingPipeline:

    def __init__(self, steps=None):

        self.steps = steps or []

    def add_step(self, step):

        if not callable(step):
            raise TypeError(
                "Preprocessing step must be callable"
            )

        self.steps.append(step)

    def remove_steps(self):

        self.steps.clear()

    def execute(self, data):

        processed_data = data

        for step in self.steps:

            processed_data = step(
                processed_data
            )

            if processed_data is None:
                raise ValueError(
                    "Preprocessing step returned None"
                )

        return processed_data

    def get_steps(self):

        return [
            step.__name__
            for step in self.steps
        ]