from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.computer_vision.density.density_estimator import DensityEstimator

router = APIRouter()
_estimator = DensityEstimator()


class DensityRequest(BaseModel):
    detections: list[dict[str, Any]] = Field(default_factory=list)
    capacity: float = Field(default=40.0, gt=0)
    lane_count: int = Field(default=1, ge=1)


@router.post("/analyze")
async def analyze_density(payload: DensityRequest):
    try:
        return {
            "success": True,
            **_estimator.analyze(
                payload.detections, payload.capacity, payload.lane_count
            ),
        }
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/thresholds")
async def density_thresholds():
    return {"low": 20, "moderate": 45, "high": 75, "severe": 90}
