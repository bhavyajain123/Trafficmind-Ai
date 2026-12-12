class BaselineComparator:

    def __init__(self):
        self.lower_is_better = [
            "average_waiting_time",
            "total_queue",
            "average_travel_time"
        ]

        self.higher_is_better = [
            "average_speed",
            "throughput"
        ]

    def compare(self, baseline, proposed):

        results = {}

        metrics = set(baseline) & set(proposed)

        for metric in metrics:

            old_value = baseline[metric]
            new_value = proposed[metric]

            if old_value == 0:
                improvement = None
            else:
                improvement = (
                    (old_value - new_value)
                    / abs(old_value)
                ) * 100

                if metric in self.higher_is_better:
                    improvement = -improvement

            results[metric] = {
                "baseline": old_value,
                "proposed": new_value,
                "improvement_percent": improvement
            }

        return results