class DetectionMetrics:

    def __init__(self):
        self.true_positives = 0
        self.false_positives = 0
        self.false_negatives = 0

    def update(self, tp, fp, fn):

        self.true_positives += tp
        self.false_positives += fp
        self.false_negatives += fn

    def calculate(self):

        tp = self.true_positives
        fp = self.false_positives
        fn = self.false_negatives

        precision = tp / (tp + fp) if tp + fp > 0 else 0

        recall = tp / (tp + fn) if tp + fn > 0 else 0

        f1_score = (
            2 * precision * recall / (precision + recall)
            if precision + recall > 0
            else 0
        )

        return {
            "precision": precision,
            "recall": recall,
            "f1_score": f1_score,
            "true_positives": tp,
            "false_positives": fp,
            "false_negatives": fn
        }

    def reset(self):

        self.true_positives = 0
        self.false_positives = 0
        self.false_negatives = 0


if __name__ == "__main__":

    metrics = DetectionMetrics()

    metrics.update(
        tp=85,
        fp=10,
        fn=5
    )

    print(metrics.calculate())