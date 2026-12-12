class ConflictResolver:

    def __init__(self, conflict_pairs=None):

        self.conflict_pairs = (
            conflict_pairs or []
        )

    def is_conflicting(self, phase_a, phase_b):

        pair = {phase_a, phase_b}

        return any(
            pair == set(conflict)
            for conflict in self.conflict_pairs
        )

    def resolve(self, proposed_phases, queue_scores):

        proposed_phases = list(proposed_phases)
        queue_scores = list(queue_scores)

        if len(proposed_phases) != len(queue_scores):
            raise ValueError(
                "Phase and score counts must match."
            )

        selected = []

        # Highest-priority proposals are considered first.
        order = sorted(
            range(len(proposed_phases)),
            key=lambda i: queue_scores[i],
            reverse=True
        )

        for index in order:

            candidate = proposed_phases[index]

            safe = True

            for existing in selected:

                if self.is_conflicting(
                    candidate,
                    existing
                ):
                    safe = False
                    break

            if safe:
                selected.append(candidate)

            else:
                # -1 means no phase was approved.
                selected.append(-1)

        return selected