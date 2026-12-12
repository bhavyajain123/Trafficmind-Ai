
import os
import cv2
import time
import threading
from datetime import datetime, timezone

from app.config import settings
from app.api.v1.detection import get_detector
from app.computer_vision.detection.tracking.object_tracker import ObjectTracker


class LiveStreamWorker:

    def __init__(self):
        self.capture = None
        self.thread = None
        self.running = False
        self.lock = threading.Lock()

        self.latest_frame = None
        self.latest_stats = {
            "status": "stopped",
            "vehicle_count": 0,
            "vehicle_types": {},
            "last_updated": None,
            "error": None,
        }

        self.tracker = ObjectTracker(
            max_distance=80,
            max_age=10,
        )

    def start(self):
        if self.running:
            return {"message": "Live stream is already running"}

        url = settings.LIVE_CAMERA_URL

        if not url:
            raise ValueError("LIVE_CAMERA_URL is not configured")

        self.running = True
        self.latest_stats["status"] = "connecting"

        self.thread = threading.Thread(
            target=self._process_stream,
            daemon=True,
        )
        self.thread.start()

        return {"message": "Live stream worker started"}

    def stop(self):
        self.running = False

        if self.thread and self.thread.is_alive():
            self.thread.join(timeout=5)

        with self.lock:
            if self.capture:
                self.capture.release()
                self.capture = None

            self.latest_stats["status"] = "stopped"

        return {"message": "Live stream stopped"}

    def _process_stream(self):
        while self.running:
            try:
                url = settings.LIVE_CAMERA_URL

                # Local video file (e.g. data/videos/indian_traffic.mp4) is
                # played in an endless loop at real-time speed, like a live cam.
                is_file = os.path.isfile(url)

                self.capture = cv2.VideoCapture(url, cv2.CAP_FFMPEG)

                fps = self.capture.get(cv2.CAP_PROP_FPS) if is_file else 0
                frame_delay = 1.0 / fps if fps and fps > 0 else 0

                if not self.capture.isOpened():
                    self.latest_stats["status"] = "reconnecting"
                    self.latest_stats["error"] = "Unable to open camera stream"
                    time.sleep(3)
                    continue

                self.latest_stats["status"] = "live"
                self.latest_stats["error"] = None

                detector = get_detector()

                while self.running:
                    frame_start = time.time()
                    success, frame = self.capture.read()

                    if not success and is_file:
                        self.capture.set(cv2.CAP_PROP_POS_FRAMES, 0)
                        success, frame = self.capture.read()

                    if not success:
                        self.latest_stats["status"] = "reconnecting"
                        break

                    detections = detector.detect(frame)
                    tracked = self.tracker.update(detections)

                    vehicle_types = {}

                    for vehicle in tracked:
                        vehicle_type = vehicle.get("vehicle_type", "unknown")
                        vehicle_types[vehicle_type] = (
                            vehicle_types.get(vehicle_type, 0) + 1
                        )

                        bbox = vehicle.get("bbox")

                        if bbox and len(bbox) == 4:
                            x1, y1, x2, y2 = map(int, bbox)

                            cv2.rectangle(
                                frame,
                                (x1, y1),
                                (x2, y2),
                                (0, 255, 0),
                                2,
                            )

                            label = (
                                f"{vehicle_type} "
                                f"ID:{vehicle.get('track_id', -1)}"
                            )

                            cv2.putText(
                                frame,
                                label,
                                (x1, max(y1 - 10, 20)),
                                cv2.FONT_HERSHEY_SIMPLEX,
                                0.5,
                                (0, 255, 0),
                                2,
                            )

                    total = len(tracked)

                    cv2.putText(
                        frame,
                        f"Vehicles: {total}",
                        (20, 35),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        1,
                        (0, 255, 255),
                        2,
                    )

                    height, width = frame.shape[:2]

                    if width > 960:
                        frame = cv2.resize(
                            frame,
                            (960, int(height * 960 / width)),
                        )

                    encoded, buffer = cv2.imencode(
                        ".jpg",
                        frame,
                        [cv2.IMWRITE_JPEG_QUALITY, 75],
                    )

                    if encoded:
                        with self.lock:
                            self.latest_frame = buffer.tobytes()
                            self.latest_stats = {
                                "status": "live",
                                "vehicle_count": total,
                                "vehicle_types": vehicle_types,
                                "last_updated": datetime.now(
                                    timezone.utc
                                ).isoformat(),
                                "error": None,
                            }

                    if frame_delay:
                        remaining = frame_delay - (time.time() - frame_start)
                        if remaining > 0:
                            time.sleep(remaining)

                if self.capture:
                    self.capture.release()
                    self.capture = None

                if self.running:
                    time.sleep(2)

            except Exception as exc:
                self.latest_stats["status"] = "error"
                self.latest_stats["error"] = str(exc)

                if self.capture:
                    self.capture.release()
                    self.capture = None

                if self.running:
                    time.sleep(3)

    def get_frame(self):
        with self.lock:
            return self.latest_frame

    def get_stats(self):
        with self.lock:
            return dict(self.latest_stats)


live_stream_worker = LiveStreamWorker()
