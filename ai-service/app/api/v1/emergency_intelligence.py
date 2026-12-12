
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.emergency.emergency_classifier import EmergencyClassifier
from app.emergency.emergency_priority import EmergencyPriority
from app.emergency.arrival_time_estimator import ArrivalTimeEstimator
from app.emergency.route_optimizer import EmergencyRouteOptimizer
from app.emergency.green_corridor import GreenCorridor
from app.emergency.junction_coordinator import JunctionCoordinator
from app.emergency.emergency_safety import EmergencySafety


router = APIRouter()

# Reusable service instances
classifier = EmergencyClassifier()
priority_engine = EmergencyPriority()
arrival_estimator = ArrivalTimeEstimator()
green_corridor = GreenCorridor()
junction_coordinator = JunctionCoordinator()
safety_engine = EmergencySafety()


class EmergencyIntelligenceRequest(BaseModel):
    vehicle_id: str = Field(min_length=1)
    detected_label: str = Field(min_length=1)

    start_junction: str = Field(min_length=1)
    destination_junction: str = Field(min_length=1)

    # Road weights are assumed to be distances in kilometres.
    road_network: dict[str, dict[str, float]]

    speed_kmph: float = Field(default=30, ge=0)
    waiting_time: float = Field(default=0, ge=0)
    distance_to_junction_km: float = Field(default=0, ge=0)
    traffic_delay_minutes: float = Field(default=0, ge=0)

    green_duration: int = Field(default=30, ge=10, le=60)

    signal_phase: int = Field(default=0, ge=0)
    num_phases: int = Field(default=4, ge=1)
    green_time: int = Field(default=30, ge=0)

    pedestrians_present: bool = False
    crossing_completed: bool = True


@router.post("/analyze")
async def analyze_emergency(payload: EmergencyIntelligenceRequest):

    try:
        # 1. Classify emergency vehicle
        vehicle_type = classifier.classify(payload.detected_label)

        if vehicle_type == "normal":
            raise HTTPException(
                status_code=422,
                detail="Detected vehicle is not an emergency vehicle."
            )

        # Normalize classifier output for priority engine
        normalized_type = (
            "fire_truck" if vehicle_type == "firetruck"
            else vehicle_type
        )

        # 2. Calculate emergency priority
        priority_score = priority_engine.calculate_priority(
            normalized_type,
            waiting_time=payload.waiting_time,
            distance=payload.distance_to_junction_km,
        )

        # 3. Find shortest route
        optimizer = EmergencyRouteOptimizer(payload.road_network)

        route_result = optimizer.find_shortest_route(
            payload.start_junction,
            payload.destination_junction,
        )

        if not route_result["route"]:
            raise HTTPException(
                status_code=422,
                detail="No route available between the supplied junctions."
            )

        # 4. Estimate arrival time
        eta = arrival_estimator.estimate(
            distance_km=route_result["distance"],
            speed_kmph=payload.speed_kmph,
            traffic_delay=payload.traffic_delay_minutes,
        )

        # 5. Validate signal safety
        safety_result = safety_engine.validate_emergency_action(
            phase=payload.signal_phase,
            green_time=payload.green_time,
            num_phases=payload.num_phases,
        )

        pedestrian_clear = safety_engine.check_pedestrian_clearance(
            pedestrians_present=payload.pedestrians_present,
            crossing_completed=payload.crossing_completed,
        )

        transition_plan = safety_engine.get_transition_plan()

        # Emergency green is permitted only when both checks pass.
        green_allowed = safety_result["safe"] and pedestrian_clear
        transition_plan["green_allowed"] = green_allowed

        # 6. Create simulated green corridor only if safe
        corridor = None
        next_junction = None

        if green_allowed:
            corridor = green_corridor.create_corridor(
                vehicle_id=payload.vehicle_id,
                route=route_result["route"],
                green_duration=payload.green_duration,
            )

            next_junction = green_corridor.get_next_junction(
                payload.vehicle_id
            )

            if next_junction:
                junction_coordinator.register_junction(next_junction)
                junction_coordinator.assign_emergency(
                    next_junction,
                    payload.vehicle_id,
                )

        return {
            "success": True,
            "service": "Emergency Intelligence",
            "vehicle": {
                "vehicle_id": payload.vehicle_id,
                "detected_label": payload.detected_label,
                "vehicle_type": normalized_type,
                "is_emergency": classifier.is_emergency(
                    payload.detected_label
                ),
                "priority_score": round(priority_score, 2),
            },
            "route": route_result,
            "arrival_estimate": eta,
            "signal_safety": {
                **safety_result,
                "pedestrian_clear": pedestrian_clear,
                "transition_plan": transition_plan,
            },
            "green_corridor": {
                "activated": corridor is not None,
                "details": corridor,
                "next_junction": next_junction,
                "mode": "simulated",
                "hardware_connected": False,
            },
        }

    except HTTPException:
        raise

    except (ValueError, KeyError, TypeError) as exc:
        raise HTTPException(status_code=422, detail=str(exc))
