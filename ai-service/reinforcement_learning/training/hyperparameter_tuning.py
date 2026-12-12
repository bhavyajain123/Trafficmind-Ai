from itertools import product


class HyperparameterTuner:

    def __init__(self, parameter_grid):

        self.parameter_grid = parameter_grid
        self.results = []

    def tune(self, train_and_evaluate):

        keys = list(self.parameter_grid.keys())

        combinations = list(product(
            *[
                self.parameter_grid[key]
                for key in keys
            ]
        ))

        self.results = []

        for values in combinations:

            params = dict(zip(keys, values))

            score = train_and_evaluate(params)

            result = {
                "parameters": params,
                "score": float(score)
            }

            self.results.append(result)

            print(
                f"Parameters: {params} | "
                f"Score: {score}"
            )

        if not self.results:
            raise ValueError("No parameter combinations found.")

        # Assumes higher evaluation score is better.
        best_result = max(
            self.results,
            key=lambda item: item["score"]
        )

        return {
            "best_parameters": best_result["parameters"],
            "best_score": best_result["score"],
            "all_results": self.results
        }


if __name__ == "__main__":

    parameter_grid = {
        "learning_rate": [0.001, 0.0005],
        "gamma": [0.95, 0.99],
        "batch_size": [32, 64]
    }

    def example_evaluator(params):

        # Replace with actual model training and evaluation.
        return 1.0 - abs(
            params["learning_rate"] - 0.0005
        )

    tuner = HyperparameterTuner(parameter_grid)

    result = tuner.tune(example_evaluator)

    print("Best configuration:", result["best_parameters"])