import numpy as np
import pandas as pd


class DataDriftMonitor:

    def __init__(self, threshold=0.2, bins=10):

        self.threshold = threshold
        self.bins = bins

    def calculate_psi(self, reference, current):

        reference = np.asarray(reference, dtype=float)
        current = np.asarray(current, dtype=float)

        reference = reference[np.isfinite(reference)]
        current = current[np.isfinite(current)]

        if len(reference) == 0 or len(current) == 0:
            raise ValueError("Both datasets need valid numeric values")

        edges = np.unique(
            np.quantile(
                reference,
                np.linspace(0, 1, self.bins + 1)
            )
        )

        if len(edges) < 2:
            return 0.0

        edges[0] = -np.inf
        edges[-1] = np.inf

        ref_counts, _ = np.histogram(reference, bins=edges)
        cur_counts, _ = np.histogram(current, bins=edges)

        ref_pct = ref_counts / len(reference)
        cur_pct = cur_counts / len(current)

        epsilon = 1e-6

        ref_pct = np.clip(ref_pct, epsilon, None)
        cur_pct = np.clip(cur_pct, epsilon, None)

        psi = np.sum(
            (cur_pct - ref_pct) *
            np.log(cur_pct / ref_pct)
        )

        return float(psi)

    def compare(self, reference_df, current_df):

        results = {}

        for column in reference_df.select_dtypes(
            include="number"
        ).columns:

            if column not in current_df.columns:
                continue

            psi = self.calculate_psi(
                reference_df[column],
                current_df[column]
            )

            results[column] = {
                "psi": psi,
                "drift_detected": psi >= self.threshold
            }

        return results


if __name__ == "__main__":

    reference = pd.read_csv("data/reference_data.csv")
    current = pd.read_csv("data/current_data.csv")

    monitor = DataDriftMonitor()

    print(
        monitor.compare(reference, current)
    )