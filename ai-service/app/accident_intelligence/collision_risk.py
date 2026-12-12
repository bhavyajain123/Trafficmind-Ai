
class CollisionRisk:

    def __init__(
        self,
        critical_ttc=1.5,
        warning_ttc=3.0
    ):
        self.critical_ttc = critical_ttc
        self.warning_ttc = warning_ttc

    def calculate_ttc(self, distance, relative_speed):

        if distance < 0:
            raise ValueError("Distance cannot be negative.")

        if relative_speed <= 0:
            return float("inf")

        return distance / relative_speed

    def assess_risk(self, distance, relative_speed):

        ttc = self.calculate_ttc(
            distance,
            relative_speed
        )

        if ttc <= self.critical_ttc:
            risk = "critical"

        elif ttc <= self.warning_ttc:
            risk = "high"

        elif ttc <= 5:
            risk = "medium"

        else:
            risk = "low"

        return {
            "time_to_collision": ttc,
            "risk_level": risk
        }
