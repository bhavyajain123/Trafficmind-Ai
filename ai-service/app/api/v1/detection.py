
from functools import lru_cache

import cv2
import numpy as np
from fastapi import APIRouter, File, HTTPException, UploadFile

from app.computer_vision.detection.vehicle_detector import VehicleDetector
from app.computer_vision.detection.pedestrian_detector import PedestrianDetector

router = APIRouter()


@lru_cache
def get_detector():
    return VehicleDetector()


@lru_cache
def get_pedestrian_detector():
    return PedestrianDetector()


async def read_image(file: UploadFile):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Unsupported image format")

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Empty image uploaded")

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB limit")

    image_array = np.frombuffer(content, np.uint8)
    frame = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if frame is None:
        raise HTTPException(status_code=400, detail="Invalid image")

    return frame


@router.post("/vehicles")
async def detect_vehicles(file: UploadFile = File(...)):
    frame = await read_image(file)

    try:
        detector = get_detector()
        detections = detector.detect(frame)
        summary = detector.count_vehicles(detections)

        return {
            "success": True,
            "summary": summary,
            "detections": detections
        }

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/pedestrians")
async def detect_pedestrians(file: UploadFile = File(...)):
    frame = await read_image(file)

    try:
        detector = get_pedestrian_detector()
        summary = detector.get_pedestrian_summary(frame)

        return {
            "success": True,
            "summary": summary,
            "total_pedestrians": summary["total_pedestrians"],
            "detections": summary["detections"]
        }

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
