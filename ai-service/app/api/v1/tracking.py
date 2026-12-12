
from fastapi import APIRouter, HTTPException

from app.computer_vision.detection.tracking.object_tracker import ObjectTracker

router = APIRouter()

_tracker = ObjectTracker()


@router.get("/status")
async def tracking_status():
    return {
        "success": True,
        "tracking_engine": "CentroidTracker",
        "status": "available",
        "active_tracks": len(_tracker.tracks),
        "note": "Centroid-based vehicle tracking is enabled."
    }


@router.post("/update")
async def update_tracking(payload: dict):

    detections = payload.get("detections")

    if not isinstance(detections, list):
        raise HTTPException(
            status_code=400,
            detail="detections must be a list"
        )

    for detection in detections:
        if not isinstance(detection, dict):
            raise HTTPException(
                status_code=400,
                detail="Each detection must be an object"
            )

        bbox = detection.get("bbox")

        if not isinstance(bbox, list) or len(bbox) != 4:
            raise HTTPException(
                status_code=400,
                detail="Each detection must contain a valid 4-value bbox"
            )

    tracked_detections = _tracker.update(detections)

    return {
        "success": True,
        "tracking_engine": "CentroidTracker",
        "total_detections": len(detections),
        "total_tracked": len(tracked_detections),
        "tracked_detections": tracked_detections
    }


@router.post("/reset")
async def reset_tracking():
    _tracker.reset()

    return {
        "success": True,
        "message": "Tracker state reset"
    }
