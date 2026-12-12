
from fastapi import APIRouter

from app.api.v1 import (
    detection,
    health,
    tracking,
    traffic_density,
    video_tracking,
    forecasting,
    signal_optimization,
    accident_intelligence,
    emergency_intelligence,
    junction,
)
api_router = APIRouter()

api_router.include_router(
    health.router,
    prefix="/health",
    tags=["System Health"]
)

api_router.include_router(
    detection.router,
    prefix="/detection",
    tags=["Vehicle Detection"]
)

api_router.include_router(
    tracking.router,
    prefix="/tracking",
    tags=["Vehicle Tracking"]
)

api_router.include_router(
    traffic_density.router,
    prefix="/density",
    tags=["Traffic Density"]
)

api_router.include_router(
    video_tracking.router,
    prefix="/video",
    tags=["Video Tracking"]
)

api_router.include_router(
    forecasting.router,
    prefix="/forecast",
    tags=["Traffic Forecasting"]
)
api_router.include_router(
    signal_optimization.router,
    prefix="/signal-optimization",
    tags=["Adaptive Signal Optimization"]
)
api_router.include_router(
    accident_intelligence.router,
    prefix="/accident-intelligence",
    tags=["Accident Intelligence"]
)
api_router.include_router(
    emergency_intelligence.router,
    prefix="/emergency-intelligence",
    tags=["Emergency Intelligence"]
)
api_router.include_router(
    junction.router,
    prefix="/junction",
    tags=["Smart Junction (4-road adaptive signal)"]
)
