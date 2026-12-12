
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.prediction.traffic_predictor import TrafficPredictor

router = APIRouter()

MODEL_PATH = (
    Path(__file__).resolve().parents[3]
    / "models"
    / "traffic_model.joblib"
)

_predictor = TrafficPredictor(str(MODEL_PATH))


class ForecastRequest(BaseModel):
    hour: int = Field(ge=0, le=23)
    day_of_week: int = Field(ge=0, le=6)
    is_weekend: int = Field(ge=0, le=1)
    month: int = Field(ge=1, le=12)

    vehicle_count: float = Field(ge=0)
    average_speed: float | None = Field(default=None, ge=0)
    occupancy: float = Field(ge=0, le=100)
    previous_traffic: float | None = Field(default=None, ge=0)


@router.post("/predict")
async def predict_traffic(payload: ForecastRequest):
    if _predictor.model is None:
        raise HTTPException(
            status_code=503,
            detail="Traffic prediction model is not trained or unavailable."
        )

    try:
        result = _predictor.predict(payload.model_dump())

        return {
            "success": True,
            "message": "Traffic forecast generated successfully",
            "input_completeness": {
                "average_speed_available": payload.average_speed is not None,
                "historical_traffic_available": payload.previous_traffic is not None
            },
            **result
        }

    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to generate traffic forecast: {str(exc)}"
        )
