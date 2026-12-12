class IncidentVerification:

    def __init__(self, minimum_confidence=0.6):
        self.minimum_confidence = minimum_confidence

    def verify(
            self,
            accident_detected=False,
            abnormal_motion=False,
            collision_risk="low",
            stopped_vehicle=False,
            camera_confirmation=False
    ):
        score = 0.0

        if accident_detected:
            score += 0.30

        if abnormal_motion:
            score += 0.20

        if collision_risk in ("high", "critical"):
            score += 0.20

        if stopped_vehicle:
            score += 0.10

        if camera_confirmation:
            score += 0.20

        verified = score >= self.minimum_confidence

        return {
            "verified": verified,
            "confidence": round(score, 2),
            "status": (
                "confirmed_candidate"
                if verified
                else "needs_review"
            )
        }