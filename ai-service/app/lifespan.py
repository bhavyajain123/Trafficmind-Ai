
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.device_manager import DeviceManager
from app.core.logging import logger
from app.core.model_registry import ModelRegistry
from app.junction.engine import junction_engine


@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("Starting TrafficMind AI Engine")

    app.state.device_manager = DeviceManager()
    app.state.model_registry = ModelRegistry()

    try:
        logger.info(
            "AI Device: %s",
            app.state.device_manager.get_device()
        )

        logger.info("Starting four-camera junction engine")

        junction_engine.start()

        logger.info("Four-camera junction startup initiated")
        logger.info("TrafficMind startup completed")

        yield

    finally:
        logger.info("Stopping TrafficMind AI Engine")

        junction_engine.stop()

        logger.info("TrafficMind AI Engine stopped")
