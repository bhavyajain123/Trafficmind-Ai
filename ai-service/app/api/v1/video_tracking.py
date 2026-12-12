
import os
import tempfile
import base64
from pathlib import Path
import asyncio

from fastapi.responses import StreamingResponse
from app.computer_vision.detection.live_stream import live_stream_worker

import cv2
from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.api.v1.detection import get_detector
from app.computer_vision.detection.tracking.object_tracker import ObjectTracker


router = APIRouter()

MAX_VIDEO_SIZE = 100 * 1024 * 1024  # 100 MB
MAX_PROCESSED_FRAMES = 300
MAX_PREVIEW_FRAMES = 12
ALLOWED_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv"}


@router.post("/process")
async def process_video(
    file: UploadFile = File(...),
    frame_stride: int = Query(default=2, ge=1, le=10),
):
    """
    Process a video frame-by-frame and assign vehicle tracking IDs.

    frame_stride=1 processes every frame.
    frame_stride=2 processes every second frame.

    Returns tracking results and up to 12 annotated frame previews.
    """

    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Supported video formats: MP4, AVI, MOV and MKV",
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Empty video uploaded",
        )

    if len(content) > MAX_VIDEO_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Video exceeds the 100 MB limit",
        )

    temp_path = None
    capture = None

    try:
        with tempfile.NamedTemporaryFile(
            suffix=suffix,
            delete=False,
        ) as temp_file:
            temp_file.write(content)
            temp_path = temp_file.name

        capture = cv2.VideoCapture(temp_path)

        if not capture.isOpened():
            raise HTTPException(
                status_code=400,
                detail="Unable to open video. Check the video file.",
            )

        fps = capture.get(cv2.CAP_PROP_FPS)
        total_frames = int(
            capture.get(cv2.CAP_PROP_FRAME_COUNT)
        )

        if total_frames <= 0:
            raise HTTPException(
                status_code=400,
                detail="Video contains no readable frames",
            )

        estimated_processed = (
            total_frames + frame_stride - 1
        ) // frame_stride

        if estimated_processed > MAX_PROCESSED_FRAMES:
            raise HTTPException(
                status_code=413,
                detail=(
                    f"Video is too long for this request. "
                    f"Maximum processed frames: {MAX_PROCESSED_FRAMES}. "
                    f"Increase frame_stride or upload a shorter video."
                ),
            )

        detector = get_detector()

        tracker = ObjectTracker(
            max_distance=80,
            max_age=10,
        )

        frame_results = []
        preview_frames = []

        processed_frames = 0
        frame_index = 0
        vehicle_types = {}

        preview_interval = max(
            1,
            (estimated_processed + MAX_PREVIEW_FRAMES - 1)
            // MAX_PREVIEW_FRAMES,
        )

        while True:
            success, frame = capture.read()

            if not success:
                break

            if frame_index % frame_stride == 0:

                detections = detector.detect(frame)
                tracked = tracker.update(detections)

                # Count vehicle detections
                for vehicle in tracked:
                    vehicle_type = vehicle.get(
                        "vehicle_type",
                        "unknown",
                    )

                    vehicle_types[vehicle_type] = (
                        vehicle_types.get(vehicle_type, 0) + 1
                    )

                # Store frame-wise tracking information
                frame_results.append({
                    "frame_number": frame_index,
                    "timestamp_seconds": (
                        round(frame_index / fps, 2)
                        if fps > 0 else None
                    ),
                    "vehicle_count": len(tracked),
                    "vehicles": tracked,
                })

              
                if (
                    processed_frames % preview_interval == 0
                    and len(preview_frames) < MAX_PREVIEW_FRAMES
                ):

                    preview = frame.copy()

                    for vehicle in tracked:

                        bbox = vehicle.get("bbox")

                        if not bbox or len(bbox) != 4:
                            continue

                        x1, y1, x2, y2 = map(
                            int,
                            bbox,
                        )

                        track_id = vehicle.get(
                            "track_id",
                            -1,
                        )

                        vehicle_type = vehicle.get(
                            "vehicle_type",
                            "vehicle",
                        )

                        confidence = vehicle.get(
                            "confidence",
                            0,
                        )

                       
                        cv2.rectangle(
                            preview,
                            (x1, y1),
                            (x2, y2),
                            (0, 255, 0),
                            2,
                        )

                        # Draw vehicle label
                        label = (
                            f"{vehicle_type} "
                            f"ID:{track_id} "
                            f"{confidence:.2f}"
                        )

                        cv2.putText(
                            preview,
                            label,
                            (x1, max(y1 - 10, 20)),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.5,
                            (0, 255, 0),
                            2,
                        )

                    # Resize preview to maximum width 640
                    height, width = preview.shape[:2]

                    if width > 640:
                        new_height = int(
                            height * 640 / width
                        )

                        preview = cv2.resize(
                            preview,
                            (640, new_height),
                        )

                  
                    encoded, buffer = cv2.imencode(
                        ".jpg",
                        preview,
                        [
                            cv2.IMWRITE_JPEG_QUALITY,
                            70,
                        ],
                    )

                    if encoded:
                        image_base64 = base64.b64encode(
                            buffer.tobytes()
                        ).decode("utf-8")

                        preview_frames.append({
                            "frame_number": frame_index,
                            "timestamp_seconds": (
                                round(frame_index / fps, 2)
                                if fps > 0 else None
                            ),
                            "image": (
                                "data:image/jpeg;base64,"
                                + image_base64
                            ),
                        })

                processed_frames += 1

            frame_index += 1

        unique_vehicle_ids = tracker.next_id - 1

        return {
            "success": True,
            "message": "Video tracking completed successfully",

            "video": {
                "total_frames": total_frames,
                "processed_frames": processed_frames,
                "fps": round(fps, 2) if fps > 0 else None,
                "frame_stride": frame_stride,
            },

            "tracking": {
                "tracking_engine": "CentroidTracker",
                "unique_vehicle_ids_assigned": unique_vehicle_ids,
                "vehicle_detection_counts": vehicle_types,
            },

            "frames": frame_results,

            "preview_frames": preview_frames,
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Video processing failed: {str(exc)}",
        )

    finally:
        if capture is not None:
            capture.release()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


@router.post("/live/start")
async def start_live_stream():
    """Start continuous live camera processing."""

    try:
        result = live_stream_worker.start()

        return {
            "success": True,
            **result,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to start live stream: {str(exc)}",
        )


@router.post("/live/stop")
async def stop_live_stream():
    """Stop live camera processing."""

    result = live_stream_worker.stop()

    return {
        "success": True,
        **result,
    }


@router.get("/live/status")
async def live_stream_status():
    """Get latest live traffic detection statistics."""

    return {
        "success": True,
        "data": live_stream_worker.get_stats(),
    }


@router.get("/live/stream")
async def live_video_stream():
    """Return annotated live video as an MJPEG stream."""

    if not live_stream_worker.running:
        raise HTTPException(
            status_code=409,
            detail="Live stream is not running. Start it first.",
        )

    async def generate_frames():

        while live_stream_worker.running:

            frame = live_stream_worker.get_frame()

            if frame is not None:
                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n"
                    + frame
                    + b"\r\n"
                )

            await asyncio.sleep(0.05)

    return StreamingResponse(
        generate_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame",
        headers={
            "Cache-Control": "no-cache",
            "Pragma": "no-cache",
        },
    )
