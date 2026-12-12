from threading import RLock
from typing import Any

from app.core.logging import logger


class ModelRegistry:
    def __init__(self):
        self._models: dict[str, Any] = {}
        self._metadata: dict[str, dict] = {}
        self._lock = RLock()

    def register(self, name, model, version="1.0.0", description=""):
        if not name:
            raise ValueError("Model name is required")
        with self._lock:
            self._models[name] = model
            self._metadata[name] = {
                "name": name,
                "version": version,
                "description": description,
                "status": "loaded",
            }
        logger.info("Model registered: %s", name)

    def get(self, name):
        with self._lock:
            if name not in self._models:
                raise KeyError(f"Model not registered: {name}")
            return self._models[name]

    def exists(self, name):
        with self._lock:
            return name in self._models

    def remove(self, name):
        with self._lock:
            self._models.pop(name, None)
            self._metadata.pop(name, None)

    def list_models(self):
        with self._lock:
            return list(self._metadata.values())

    def clear(self):
        with self._lock:
            self._models.clear()
            self._metadata.clear()
