
import json
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    APP_NAME: str = "TrafficMind AI Engine"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    API_V1_PREFIX: str = "/api/v1"
    HOST: str = "0.0.0.0"
    PORT: int = 8001

    DATABASE_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "trafficmind"

    MODEL_DIR: str = "models"
    DATA_DIR: str = "data"
    DEVICE: str = "auto"

    YOLO_MODEL: str = "yolo11n.pt"
    CONFIDENCE_THRESHOLD: float = 0.40
    IOU_THRESHOLD: float = 0.45

    MAX_VIDEO_SIZE_MB: int = 500
    MAX_FRAME_BUFFER: int = 100

    CACHE_TTL: int = 300
    REQUEST_TIMEOUT: int = 30

    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
        "https://frontendtrafficai.vercel.app",
    ]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_allowed_origins(cls, value):
        if isinstance(value, str):
            return json.loads(value)
        return value

    LOG_LEVEL: str = "INFO"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
