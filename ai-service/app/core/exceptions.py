from fastapi import Request
from fastapi.responses import JSONResponse


class TrafficMindException(Exception):
    def __init__(self, message, code="TRAFFICMIND_ERROR"):
        self.message = str(message)
        self.code = code
        super().__init__(self.message)


class ModelNotFoundError(TrafficMindException):
    def __init__(self, model_name):
        super().__init__(f"Model '{model_name}' was not found", "MODEL_NOT_FOUND")


class ModelInferenceError(TrafficMindException):
    def __init__(self, message):
        super().__init__(message, "MODEL_INFERENCE_ERROR")


class InvalidTrafficDataError(TrafficMindException):
    def __init__(self, message):
        super().__init__(message, "INVALID_TRAFFIC_DATA")


class ResourceUnavailableError(TrafficMindException):
    def __init__(self, resource):
        super().__init__(f"{resource} is currently unavailable", "RESOURCE_UNAVAILABLE")


def register_exception_handlers(app):
    @app.exception_handler(TrafficMindException)
    async def trafficmind_exception_handler(
        request: Request, exc: TrafficMindException
    ):
        return JSONResponse(
            status_code=422, content={"error": exc.code, "message": exc.message}
        )
