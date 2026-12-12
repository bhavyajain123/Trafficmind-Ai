import asyncio

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel

from app.junction.controller import APPROACHES
from app.junction.engine import VIOLATION_DIR, junction_engine

router = APIRouter()


class ModeBody(BaseModel):
    mode: str


class EmergencyBody(BaseModel):
    approach: str
    vehicle: str = "ambulance"


class IncidentBody(BaseModel):
    approach: str
    type: str = "accident"          # accident | breakdown | closure
    note: str = ""
    block_road: bool = True


def _check(approach: str):
    if approach not in APPROACHES:
        raise HTTPException(400, f"approach must be one of {APPROACHES}")


@router.post("/start")
async def start():
    return {"success": True, **junction_engine.start()}


@router.post("/stop")
async def stop():
    return {"success": True, **junction_engine.stop()}


@router.post("/mode")
async def set_mode(body: ModeBody):
    if body.mode not in ("adaptive", "fixed"):
        raise HTTPException(400, "mode must be 'adaptive' or 'fixed'")
    junction_engine.set_mode(body.mode)
    return {"success": True, "mode": body.mode}


@router.get("/state")
async def state():
    return {"success": True, "data": junction_engine.snapshot()}


@router.get("/history")
async def history():
    return {"success": True, "data": list(junction_engine.history)}


@router.post("/emergency")
async def emergency(body: EmergencyBody):
    """Emergency vehicle priority: give this road green as fast as safely possible."""
    _check(body.approach)
    if not junction_engine.running:
        raise HTTPException(409, "Junction is not running")
    return {"success": True, "message": junction_engine.emergency(body.approach, body.vehicle)}


@router.get("/events")
async def events(limit: int = 50, kind: str | None = None):
    items = [e for e in junction_engine.events if not kind or e["kind"] == kind]
    return {"success": True, "data": items[:limit]}


@router.get("/violations")
async def violations():
    vs = list(junction_engine.violations)
    return {
        "success": True,
        "data": vs,
        "total": len(vs),
        "fines_inr": sum(v["fine_inr"] for v in vs),
    }


@router.get("/violations/{vid}.jpg")
async def violation_image(vid: str):
    if not vid.replace("_", "").isalnum():
        raise HTTPException(400, "bad id")
    path = VIOLATION_DIR / f"{vid}.jpg"
    if not path.exists():
        raise HTTPException(404, "not found")
    return Response(content=path.read_bytes(), media_type="image/jpeg")


@router.get("/incidents")
async def incidents():
    return {"success": True, "data": junction_engine.incidents.all()}


@router.post("/incidents")
async def report_incident(body: IncidentBody):
    _check(body.approach)
    msg = f"{body.type.title()} reported on {body.approach.title()}"
    if body.note:
        msg += f": {body.note}"
    inc = junction_engine.incidents.add(body.approach, body.type, msg, "high", auto=False)
    if body.block_road:
        junction_engine.block(body.approach, body.type)
    return {"success": True, "data": inc}


@router.post("/incidents/{inc_id}/resolve")
async def resolve_incident(inc_id: int):
    inc = junction_engine.incidents.resolve(inc_id)
    if not inc:
        raise HTTPException(404, "No open incident with that id")
    with junction_engine.controller.lock:
        blocked = junction_engine.controller.approaches[inc["approach"]].blocked
    if blocked:
        junction_engine.block(inc["approach"], None)
    return {"success": True, "data": inc}


@router.post("/roads/{approach}/reopen")
async def reopen(approach: str):
    _check(approach)
    junction_engine.block(approach, None)
    return {"success": True}


@router.get("/forecast")
async def get_forecast():
    return {"success": True, "data": junction_engine.forecast()}


@router.get("/report")
async def report():
    return {"success": True, "data": junction_engine.report()}


@router.get("/frame/{approach}")
async def frame(approach: str):
    """Latest annotated JPEG of one road (used by the dashboard)."""
    if approach not in APPROACHES:
        raise HTTPException(404, "Unknown approach")
    data = junction_engine.frame(approach)
    if data is None:
        raise HTTPException(503, "No frame yet")
    return Response(content=data, media_type="image/jpeg",
                    headers={"Cache-Control": "no-store"})


@router.get("/stream/{approach}")
async def stream(approach: str):
    if approach not in APPROACHES:
        raise HTTPException(404, "Unknown approach")

    async def gen():
        last = None
        while True:
            frame = junction_engine.frame(approach)
            if frame is not None and frame is not last:
                last = frame
                yield (
                    b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + frame + b"\r\n"
                )
            await asyncio.sleep(1 / 15)

    return StreamingResponse(
        gen(), media_type="multipart/x-mixed-replace; boundary=frame"
    )
