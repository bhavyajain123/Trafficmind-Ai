import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware

from app.core.logging import logger


class TrafficMindMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        request_id = str(uuid.uuid4())
        started = time.perf_counter()
        request.state.request_id = request_id
        try:
            response = await call_next(request)
            elapsed = time.perf_counter() - started
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Process-Time"] = str(round(elapsed, 4))
            logger.info(
                "%s %s | %s | %.4fs | %s",
                request.method,
                request.url.path,
                response.status_code,
                elapsed,
                request_id,
            )
            return response
        except Exception:
            logger.exception("Request failed | %s", request_id)
            raise
