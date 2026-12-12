"""Smart 4-road junction engine.

Each road (north/east/south/west) has one camera feed. Videos are played in a
loop at real-time speed so they behave like live CCTV. A single YOLO worker
counts vehicles on every feed in turn, and the AdaptiveController turns those
counts into signal timings.
"""

from __future__ import annotations

import os
import threading
import time
from collections import deque
from pathlib import Path

import cv2

from app.computer_vision.detection.tracking.object_tracker import ObjectTracker
from app.core.logging import logger
from app.junction.analytics import IncidentMonitor, forecast
from app.junction.controller import APPROACHES, AdaptiveController

VIDEO_DIR = Path(__file__).resolve().parents[2] / "data" / "videos"
VIOLATION_DIR = Path(__file__).resolve().parents[2] / "data" / "violations"


STOP_LINE = {"north": 0.62, "east": 0.55, "south": 0.55, "west": 0.6}
RED_GRACE = 2.0  
VIOLATION_COOLDOWN = 15.0 


DEFAULT_SOURCES = {
    "north": ("indian_traffic.mp4", 0.0, "Signal chowk, day"),
    "east": ("pune.mp4", 0.16, "Pune junction"),
    "south": ("hyderabad.mp4", 0.16, "Hyderabad, evening"),
    "west": ("city_road.mp4", 0.0, "City road, night"),
}

FRAME_WIDTH = 640
DETECT_INTERVAL = float(os.getenv("JUNCTION_DETECT_INTERVAL", "0.25"))
ONNX_MODEL = Path(os.getenv("JUNCTION_ONNX_MODEL", str(Path(__file__).resolve().parents[2] / "models" / "yolo11n.onnx")))
cv2.setNumThreads(1)
_CAP_PARAMS = [cv2.CAP_PROP_N_THREADS, 1] if hasattr(cv2, "CAP_PROP_N_THREADS") else []
STREAM_FPS = int(os.getenv("JUNCTION_STREAM_FPS", "8"))
SMOOTHING = 6  

SIGNAL_BGR = {
    "green": (60, 220, 90),
    "yellow": (0, 200, 255),
    "all_red": (60, 60, 235),
    "red": (60, 60, 235),
}


def source_for(name: str) -> str:
    """Env override, e.g. JUNCTION_NORTH_SOURCE=rtsp://... or a file path."""
    env = os.getenv(f"JUNCTION_{name.upper()}_SOURCE")
    if env:
        return env
    return str(VIDEO_DIR / DEFAULT_SOURCES[name][0])


def _load_junction_detector():
    """ONNX detector if the model file exists (low RAM), else ultralytics."""
    if ONNX_MODEL.is_file():
        try:
            from app.junction.onnx_detector import OnnxVehicleDetector

            det = OnnxVehicleDetector(ONNX_MODEL)
            logger.info("Junction detector: ONNX %s (%spx)", ONNX_MODEL.name, det.imgsz)
            return det
        except Exception:
            logger.exception("ONNX detector failed, falling back to ultralytics")
    from app.api.v1.detection import get_detector

    return get_detector()


class CameraFeed(threading.Thread):
    def __init__(self, engine: "JunctionEngine", name: str):
        super().__init__(daemon=True, name=f"feed-{name}")
        self.engine = engine
        self.name_ = name
        self.source = source_for(name)
        self.crop = DEFAULT_SOURCES[name][1] if not os.getenv(
            f"JUNCTION_{name.upper()}_SOURCE"
        ) else 0.0
        self.label = DEFAULT_SOURCES[name][2]
        self.lock = threading.Lock()
        self.raw = None
        self.jpeg: bytes | None = None
        self.detections: list[dict] = []
        self.history: deque = deque(maxlen=SMOOTHING)
        self.error: str | None = None
        self.online = False
        self.tracker = ObjectTracker(max_distance=70, max_age=4)
        self.last_centers: dict[int, tuple[float, float]] = {}
        self.flagged: set[int] = set()
        self.unique_ids: set[int] = set()
        self.frame_h = 360

    def run(self):
        is_file = os.path.isfile(self.source)
        while self.engine.running:
            cap = cv2.VideoCapture(self.source, cv2.CAP_FFMPEG, _CAP_PARAMS)
            if not cap.isOpened():
                self.online = False
                self.error = f"Cannot open {self.source}"
                time.sleep(3)
                continue
            self.online, self.error = True, None
            fps = cap.get(cv2.CAP_PROP_FPS) or 25
            src_delay = 1.0 / fps if is_file else 0
            last_emit = 0.0
            while self.engine.running:
                t0 = time.time()
                ok, frame = cap.read()
                if not ok and is_file:
                    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    ok, frame = cap.read()
                if not ok:
                    break
                if t0 - last_emit >= 1.0 / STREAM_FPS:
                    last_emit = t0
                    self._publish(frame)
                if src_delay:
                    rest = src_delay - (time.time() - t0)
                    if rest > 0:
                        time.sleep(rest)
            cap.release()
            self.online = False
            time.sleep(1)

    def _publish(self, frame):
        h, w = frame.shape[:2]
        if self.crop:
            frame = frame[: int(h * (1 - self.crop))]
            h = frame.shape[0]
        frame = cv2.resize(frame, (FRAME_WIDTH, int(h * FRAME_WIDTH / w)))
        with self.lock:
            self.raw = frame
            dets = list(self.detections)

        out = frame.copy()
        self.frame_h = out.shape[0]
        sig = self.engine.controller.snapshot_signal(self.name_)
        ly = int(out.shape[0] * STOP_LINE[self.name_])
        line_col = (60, 220, 90) if sig == "green" else (60, 60, 235)
        cv2.line(out, (0, ly), (out.shape[1], ly), line_col, 2)
        cv2.putText(out, "STOP LINE", (8, ly - 6), cv2.FONT_HERSHEY_SIMPLEX,
                    0.42, line_col, 1, cv2.LINE_AA)
        for d in dets:
            x1, y1, x2, y2 = d["bbox"]
            box_col = (60, 60, 235) if d.get("track_id") in self.flagged else (255, 200, 0)
            cv2.rectangle(out, (x1, y1), (x2, y2), box_col, 2)
            cv2.putText(out, d["vehicle_type"], (x1, max(14, y1 - 5)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 200, 0), 1, cv2.LINE_AA)

        color = SIGNAL_BGR.get(sig, SIGNAL_BGR["red"])
        cv2.rectangle(out, (0, 0), (out.shape[1], 6), color, -1)
        ok, buf = cv2.imencode(".jpg", out, [cv2.IMWRITE_JPEG_QUALITY, 72])
        if ok:
            with self.lock:
                self.jpeg = buf.tobytes()


    def take_frame(self):
        with self.lock:
            return None if self.raw is None else self.raw.copy()

    def track(self, dets: list[dict], frame, red_for: float):
        """Track vehicles and return red-light violations seen in this frame."""
        tracked = self.tracker.update(dets)
        line_y = self.frame_h * STOP_LINE[self.name_]
        violations = []
        seen = {}
        for v in tracked:
            tid = v["track_id"]
            self.unique_ids.add(tid)
            x1, y1, x2, y2 = v["bbox"]
            c = ((x1 + x2) / 2, (y1 + y2) / 2)
            seen[tid] = c
            prev = self.last_centers.get(tid)
            if (
                prev
                and red_for >= RED_GRACE
                and tid not in self.flagged
                and (prev[1] - line_y) * (c[1] - line_y) < 0
                and abs(c[1] - prev[1]) < 120
            ):
                self.flagged.add(tid)
                violations.append({**v, "snapshot": self._crop(frame, v["bbox"])})
        self.last_centers = seen
        if len(self.flagged) > 500:
            self.flagged = set(list(self.flagged)[-200:])
        return tracked, violations

    @staticmethod
    def _crop(frame, bbox):
        h, w = frame.shape[:2]
        x1, y1, x2, y2 = bbox
        pad = 30
        crop = frame[max(0, y1 - pad):min(h, y2 + pad), max(0, x1 - pad):min(w, x2 + pad)]
        ok, buf = cv2.imencode(".jpg", crop, [cv2.IMWRITE_JPEG_QUALITY, 85])
        return buf.tobytes() if ok else None

    def set_detections(self, dets: list[dict]):
        types: dict[str, int] = {}
        for d in dets:
            types[d["vehicle_type"]] = types.get(d["vehicle_type"], 0) + 1
        self.history.append(types)
        with self.lock:
            self.detections = dets

    def smoothed_types(self) -> dict[str, int]:
        if not self.history:
            return {}
        keys = {k for h in self.history for k in h}
        n = len(self.history)
        return {
            k: round(sum(h.get(k, 0) for h in self.history) / n)
            for k in keys
            if round(sum(h.get(k, 0) for h in self.history) / n) > 0
        }


class _LockedController(AdaptiveController):
    def __init__(self):
        super().__init__()
        self.lock = threading.RLock()

    def snapshot_signal(self, name: str) -> str:
        with self.lock:
            return self.phase if name == self.current else "red"


class JunctionEngine:
    def __init__(self):
        self.running = False
        self.controller = _LockedController()
        self.feeds: dict[str, CameraFeed] = {}
        self.status = "stopped"
        self.error: str | None = None
        self.detector_fps = 0.0
        self.history: deque = deque(maxlen=450)  # per-2s samples (15 min)
        self._threads: list[threading.Thread] = []
        self.events: deque = deque(maxlen=200)
        self.violations: deque = deque(maxlen=100)
        self.incidents = IncidentMonitor(self)
        self.started_at = time.time()
        self.red_since: dict[str, float] = {}
        self.last_violation: dict[str, float] = {}
        self._event_id = 0

    def add_event(self, kind: str, approach: str, message: str, severity: str = "info", **extra):
        self._event_id += 1
        ev = {
            "id": self._event_id,
            "time": time.strftime("%H:%M:%S"),
            "ts": time.time(),
            "kind": kind,
            "approach": approach,
            "severity": severity,
            "message": message,
            **extra,
        }
        self.events.appendleft(ev)
        return ev

  
    def start(self):
        if self.running:
            return {"message": "Junction already running"}
        self.running = True
        self.status = "starting"
        self.error = None
        self.controller = _LockedController()
        self.history.clear()
        self.events.clear()
        self.violations.clear()
        self.incidents = IncidentMonitor(self)
        self.started_at = time.time()
        VIOLATION_DIR.mkdir(parents=True, exist_ok=True)
        self.feeds = {n: CameraFeed(self, n) for n in APPROACHES}
        for f in self.feeds.values():
            f.start()
        self._threads = [
            threading.Thread(target=self._detect_loop, daemon=True, name="junction-detect"),
            threading.Thread(target=self._control_loop, daemon=True, name="junction-control"),
        ]
        for t in self._threads:
            t.start()
        return {"message": "Junction started"}

    def stop(self):
        self.running = False
        self.status = "stopped"
        return {"message": "Junction stopped"}

    def set_mode(self, mode: str):
        with self.controller.lock:
            self.controller.set_mode(mode)

    def emergency(self, approach: str, vehicle: str = "ambulance"):
        with self.controller.lock:
            msg = self.controller.trigger_emergency(approach, source=vehicle)
        self.add_event("emergency", approach, msg, "critical", vehicle=vehicle)
        return msg

    def block(self, approach: str, reason: str | None):
        with self.controller.lock:
            self.controller.set_blocked(approach, reason)
        if reason:
            self.add_event("closure", approach, f"{approach.title()} blocked: {reason}", "high")
        else:
            self.add_event("closure", approach, f"{approach.title()} reopened", "info")
            self.incidents.resolve_road(approach)

    def _detect_loop(self):
        try:
            self.status = "loading_model"
            detector = _load_junction_detector()
        except Exception as exc:  # ultralytics missing etc.
            logger.exception("Junction detector failed to load")
            self.status, self.error = "error", f"Detector failed: {exc}"
            return

        self.status = "live"
        done = 0
        t_start = time.time()
        while self.running:
            for name in APPROACHES:
                if not self.running:
                    break
                feed = self.feeds[name]
                frame = feed.take_frame()
                if frame is None:
                    time.sleep(0.05)
                    continue
                try:
                    dets = detector.detect(frame, confidence=0.30)
                except Exception as exc:
                    self.error = f"Detection error: {exc}"
                    time.sleep(0.5)
                    continue
                sig = self.controller.snapshot_signal(name)
                now = time.time()
                if sig == "green":
                    self.red_since.pop(name, None)
                    red_for = 0.0
                else:
                    red_for = now - self.red_since.setdefault(name, now)
                tracked, violations = feed.track(dets, frame, red_for)
                for v in violations:
                    # Demo videos don't obey our virtual signal, so cap the rate
                    if now - self.last_violation.get(name, 0) >= VIOLATION_COOLDOWN:
                        self.last_violation[name] = now
                        self._record_violation(name, v)
                feed.set_detections(tracked)
                with self.controller.lock:
                    self.controller.update_counts(name, feed.smoothed_types())
                done += 1
                if DETECT_INTERVAL > 0:
                    time.sleep(DETECT_INTERVAL)
            elapsed = time.time() - t_start
            if elapsed > 2:
                self.detector_fps = round(done / elapsed, 1)
                done, t_start = 0, time.time()

    def _record_violation(self, name: str, v: dict):
        vid = f"{int(time.time() * 1000)}_{name}_{v['track_id']}"
        if v.get("snapshot"):
            (VIOLATION_DIR / f"{vid}.jpg").write_bytes(v["snapshot"])
        rec = {
            "id": vid,
            "approach": name,
            "vehicle_type": v["vehicle_type"],
            "confidence": v.get("confidence"),
            "time": time.strftime("%H:%M:%S"),
            "ts": time.time(),
            "image": f"/junction/violations/{vid}.jpg" if v.get("snapshot") else None,
            "fine_inr": 5000 if v["vehicle_type"] in ("bus", "truck") else 1000,
        }
        self.violations.appendleft(rec)
        self.add_event(
            "violation", name,
            f"Red-light jump: {v['vehicle_type']} on {name.title()} (challan Rs {rec['fine_inr']})",
            "high", violation_id=vid,
        )

    def _control_loop(self):
        last = time.time()
        last_sample = 0.0
        while self.running:
            time.sleep(0.25)
            now = time.time()
            warmed = all(
                len(f.history) >= 2 for f in self.feeds.values()
            )
            if self.status == "live" and warmed:
                with self.controller.lock:
                    self.controller.tick(now - last)
                if now - last_sample >= 2:
                    last_sample = now
                    snap = self.snapshot()
                    self.incidents.check(snap)
                    self.history.append(
                        {
                            "t": snap["time"],
                            **{n: snap["approaches"][n]["count"] for n in APPROACHES},
                            "delay_adaptive": snap["metrics"]["delay_adaptive"],
                            "delay_fixed": snap["metrics"]["delay_fixed"],
                        }
                    )
            last = now

  
    def snapshot(self) -> dict:
        with self.controller.lock:
            snap = self.controller.snapshot()
        for n in APPROACHES:
            f = self.feeds.get(n)
            snap["approaches"][n]["label"] = DEFAULT_SOURCES[n][2]
            snap["approaches"][n]["online"] = bool(f and f.online)
        snap["status"] = self.status
        snap["error"] = self.error
        snap["running"] = self.running
        snap["detector_fps"] = self.detector_fps
        snap["counters"] = {
            "violations": len(self.violations),
            "incidents_open": len(self.incidents.open()),
            "events": len(self.events),
            "unique_vehicles": sum(len(f.unique_ids) for f in self.feeds.values()),
        }
        snap["incidents"] = self.incidents.open()
        return snap

    def forecast(self) -> dict:
        return forecast(list(self.history))

    def report(self) -> dict:
        snap = self.snapshot()
        hist = list(self.history)
        per_road = {}
        for n in APPROACHES:
            series = [h[n] for h in hist] or [0]
            per_road[n] = {
                "label": DEFAULT_SOURCES[n][2],
                "avg_count": round(sum(series) / len(series), 1),
                "peak_count": max(series),
                "green_seconds": snap["approaches"][n]["green_share"],
                "unique_vehicles": len(self.feeds[n].unique_ids) if n in self.feeds else 0,
                "violations": sum(1 for v in self.violations if v["approach"] == n),
            }
        return {
            "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "runtime_seconds": round(time.time() - self.started_at),
            "mode": snap["mode"],
            "cycles": snap["cycle"],
            "metrics": snap["metrics"],
            "emergencies": snap["emergency"]["total"],
            "violations": len(self.violations),
            "fines_inr": sum(v["fine_inr"] for v in self.violations),
            "incidents": self.incidents.all(),
            "roads": per_road,
            "forecast": self.forecast(),
        }

    def frame(self, name: str) -> bytes | None:
        f = self.feeds.get(name)
        if not f:
            return None
        with f.lock:
            return f.jpeg


junction_engine = JunctionEngine()
