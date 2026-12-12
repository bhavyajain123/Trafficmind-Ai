
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, model_validator

from app.computer_vision.density.density_estimator import DensityEstimator

router = APIRouter()
_estimator = DensityEstimator()


class ApproachData(BaseModel):
    name: str
    detections: list[dict[str, Any]] = Field(default_factory=list)
    capacity: float = Field(default=40.0, gt=0)
    lane_count: int = Field(default=1, ge=1)


class SignalOptimizationRequest(BaseModel):
    north_south: ApproachData
    east_west: ApproachData
    cycle_seconds: int = Field(default=90, ge=30, le=180)
    yellow_seconds: int = Field(default=4, ge=3, le=10)
    min_green: int = Field(default=10, ge=5, le=30)
    max_green: int = Field(default=60, ge=20, le=90)

    @model_validator(mode="after")
    def validate_timings(self):
        if self.min_green > self.max_green:
            raise ValueError("min_green cannot exceed max_green")

        available = self.cycle_seconds - (2 * self.yellow_seconds)

        if available < (2 * self.min_green):
            raise ValueError(
                "Cycle is too short for the minimum green timings"
            )

        return self


def analyze_approach(data: ApproachData):
    return _estimator.analyze(
        data.detections,
        capacity=data.capacity,
        lane_count=data.lane_count,
    )


def calculate_demand(analysis: dict) -> float:
    occupancy = analysis["occupancy"]["occupancy_percent"]
    queue = analysis["queue"]["estimated_queue_vehicles"]

    queue_score = min(float(queue) * 5.0, 100.0)

    return (occupancy * 0.7) + (queue_score * 0.3)


@router.post("/recommend")
async def recommend_signal_timing(payload: SignalOptimizationRequest):
    try:
        ns_analysis = analyze_approach(payload.north_south)
        ew_analysis = analyze_approach(payload.east_west)

        ns_demand = calculate_demand(ns_analysis)
        ew_demand = calculate_demand(ew_analysis)

        total_demand = ns_demand + ew_demand

        if total_demand == 0:
            ns_ratio = ew_ratio = 0.5
        else:
            ns_ratio = ns_demand / total_demand
            ew_ratio = ew_demand / total_demand

        available_green = (
            payload.cycle_seconds - 2 * payload.yellow_seconds
        )

        ns_green = round(available_green * ns_ratio)
        ew_green = available_green - ns_green

        ns_green = max(payload.min_green, min(ns_green, payload.max_green))
        ew_green = max(payload.min_green, min(ew_green, payload.max_green))

        return {
            "success": True,
            "mode": "simulated_adaptive",
            "optimization_method": "rule_based_demand_allocation",
            "hardware_connected": False,
            "cycle_seconds": payload.cycle_seconds,
            "yellow_seconds": payload.yellow_seconds,
            "approaches": [
                {
                    "name": payload.north_south.name,
                    "demand_score": round(ns_demand, 2),
                    "green_seconds": ns_green,
                    "analysis": ns_analysis,
                },
                {
                    "name": payload.east_west.name,
                    "demand_score": round(ew_demand, 2),
                    "green_seconds": ew_green,
                    "analysis": ew_analysis,
                },
            ],
        }

    except (ValueError, KeyError, TypeError) as exc:
        raise HTTPException(status_code=422, detail=str(exc))
