
from fastapi import APIRouter

from app.accident_intelligence.accident_classifier import AccidentClassifier
from app.accident_intelligence.anomaly_detector import TrafficAnomalyDetector
from app.accident_intelligence.collision_risk import CollisionRisk
from app.accident_intelligence.abnormal_motion import AbnormalMotionDetector
from app.accident_intelligence.incident_severity import IncidentSeverity
from app.accident_intelligence.incident_verification import IncidentVerification

router = APIRouter()

accident_classifier = AccidentClassifier()
anomaly_detector = TrafficAnomalyDetector()
collision_risk = CollisionRisk()
motion_detector = AbnormalMotionDetector()
severity_classifier = IncidentSeverity()
incident_verifier = IncidentVerification()


@router.post("/analyze")
def analyze_accident(payload: dict):

    accident = accident_classifier.predict(payload)

    motion = motion_detector.detect(
        previous_speed=payload.get("previous_speed", 0),
        current_speed=payload.get("current_speed", 0),
        previous_direction=payload.get("previous_direction"),
        current_direction=payload.get("current_direction")
    )

    risk = collision_risk.assess_risk(
        distance=payload.get("distance", 0),
        relative_speed=payload.get("relative_speed", 0)
    )

    anomaly = anomaly_detector.detect(
        payload.get("traffic_value", 0)
    )

    severity = severity_classifier.classify(
        vehicles_involved=payload.get("vehicles_involved", 0),
        road_blocked=payload.get("road_blocked", False),
        emergency_required=payload.get("emergency_required", False),
        injuries_reported=payload.get("injuries_reported", False)
    )

    verification = incident_verifier.verify(
        accident_detected=accident["is_incident"],
        abnormal_motion=motion["abnormal_motion"],
        collision_risk=risk["risk_level"],
        stopped_vehicle=payload.get("stopped_vehicle", False),
        camera_confirmation=payload.get("camera_confirmation", False)
    )

    return {
        "success": True,
        "accident": accident,
        "motion": motion,
        "collision_risk": risk,
        "anomaly": anomaly,
        "severity": severity,
        "verification": verification
    }
