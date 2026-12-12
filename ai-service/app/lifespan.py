from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.device_manager import DeviceManager
from app.core.logging import logger
from app.core.model_registry import ModelRegistry


@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("Starting TrafficMind AI Engine")

    app.state.device_manager = DeviceManager()
    app.state.model_registry = ModelRegistry()

    try:
        logger.info("AI Device: %s", app.state.device_manager.get_device())

        logger.info("TrafficMind startup completed")

        yield

    finally:
        logger.info("Shutting down TrafficMind AI Engine")
