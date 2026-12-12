
class IncidentSeverity:

    def __init__(self):
        self.severity_levels = {
            0: "normal",
            1: "low",
            2: "medium",
            3: "high",
            4: "critical"
        }

    def calculate_score(
        self,
        vehicles_involved=0,
        road_blocked=False,
        emergency_required=False,
        injuries_reported=False
    ):
        score = 0

        if vehicles_involved >= 2:
            score += 1

        if vehicles_involved >= 4:
            score += 1

        if road_blocked:
            score += 1

        if emergency_required:
            score += 1

        if injuries_reported:
            score += 1

        return min(score, 4)

    def classify(self, **incident_data):
        score = self.calculate_score(**incident_data)

        return {
            "severity_score": score,
            "severity_level": self.severity_levels[score]
        }
