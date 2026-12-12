from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.config import settings
from app.core.logging import logger
from app.lifespan import lifespan
from app.middleware import TrafficMindMiddleware

app = FastAPI(
    title=settings.APP_NAME,
    description="""
    TrafficMind is an AI-powered intelligent traffic
    management engine.

    Features:
     - Real-time vehicle detection
    - Multi-object tracking
    - Traffic density analysis
    - Congestion forecasting
    - Adaptive signal optimization
    - Emergency vehicle prioritization
    - Accident intelligence
    - Smart route optimization
    - Reinforcement learning
    - Traffic simulation
    """,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


app.add_middleware(TrafficMindMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|\[::1\]):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/")
async def root():

    return {
        "project": "TrafficMind",
        "engine": "AI Traffic Intelligence",
        "version": settings.APP_VERSION,
        "status": "running",
        "documentation": "/docs",
    }


@app.on_event("startup")
async def startup_message():
    logger.info("TrafficMind API is starting")
