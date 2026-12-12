class ResultAnalyzer:

    def __init__(self):
        self.results = []

    def add_result(self, method_name, metrics):

        self.results.append({
            "method": method_name,
            "metrics": metrics
        })

    def calculate_average(self, metric_name):

        values = [
            result["metrics"][metric_name]
            for result in self.results
            if metric_name in result["metrics"]
        ]

        if not values:
            return None

        return sum(values) / len(values)

    def get_best_method(
        self,
        metric_name,
        lower_is_better=True
    ):

        valid_results = [
            result for result in self.results
            if metric_name in result["metrics"]
        ]

        if not valid_results:
            return None

        if lower_is_better:
            best = min(
                valid_results,
                key=lambda x: x["metrics"][metric_name]
            )
        else:
            best = max(
                valid_results,
                key=lambda x: x["metrics"][metric_name]
            )

        return best["method"]

    def generate_report(self):

        report = {}

        for result in self.results:

            method = result["method"]

            report[method] = result["metrics"]

        return report