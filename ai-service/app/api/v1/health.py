from datetime import datetime, timezone

from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/")
async def health_check(request: Request):

    device_manager = getattr(request.app.state, "device_manager", None)

    return {
        "success": True,
        "service": "TrafficMind AI Engine",
        "status": "heakthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "device": (device_manager.get_device() if device_manager else "unknown"),
    }


@router.get("/ready")
async def readiness_check(request: Request):

    registry = getattr(request.app.state, "model_registry", None)

    return {
        "success": True,
        "ready": True,
        "model_registry_available": registry is not None,
    }
