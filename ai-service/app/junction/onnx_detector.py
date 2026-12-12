"""Light YOLO vehicle detector for the smart junction.

Runs a YOLO model exported to ONNX (models/yolo11n.onnx) with onnxruntime, so
torch and ultralytics are never loaded: they need far more RAM than a small
cloud instance has. Returns the same format as VehicleDetector.detect().
"""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np

# COCO class id -> label, vehicles only (same set VehicleDetector keeps)
VEHICLES = {1: "bicycle", 2: "car", 3: "motorcycle", 5: "bus", 7: "truck"}


class OnnxVehicleDetector:
    def __init__(self, model_path: str | Path, threads: int = 1, iou: float = 0.45):
        import onnxruntime as ort

        opts = ort.SessionOptions()
        opts.intra_op_num_threads = threads
        opts.inter_op_num_threads = 1
        opts.enable_cpu_mem_arena = False  # keeps RAM low between runs
        self.session = ort.InferenceSession(
            str(model_path), sess_options=opts, providers=["CPUExecutionProvider"]
        )
        out_shape = self.session.get_outputs()[0].shape
        if len(out_shape) != 3 or out_shape[1] != 84:
            raise ValueError(
                f"Expected a YOLO detect export with output (1, 84, N), got {out_shape}. "
                "Export with: YOLO('yolo11n.pt').export(format='onnx', imgsz=416, opset=12)"
            )
        inp = self.session.get_inputs()[0]
        self.input_name = inp.name
        size = inp.shape[2]
        self.imgsz = size if isinstance(size, int) else 320
        self.iou = iou
        self._class_ids = np.array(list(VEHICLES), dtype=np.int64)

    def detect(self, frame, confidence: float = 0.30, **_ignored) -> list[dict]:
        if frame is None:
            raise ValueError("Input frame cannot be empty")
        h, w = frame.shape[:2]
        s = self.imgsz

        # Letterbox to s x s, like ultralytics does
        r = min(s / w, s / h)
        nw, nh = int(round(w * r)), int(round(h * r))
        left, top = (s - nw) // 2, (s - nh) // 2
        canvas = np.full((s, s, 3), 114, dtype=np.uint8)
        canvas[top:top + nh, left:left + nw] = cv2.resize(
            frame, (nw, nh), interpolation=cv2.INTER_LINEAR
        )
        blob = cv2.dnn.blobFromImage(canvas, 1 / 255.0, swapRB=True)

        pred = self.session.run(None, {self.input_name: blob})[0][0].T  # (N, 4 + classes)
        scores = pred[:, 4:]
        cls = scores.argmax(axis=1)
        conf = scores[np.arange(len(cls)), cls]
        keep = (conf >= confidence) & np.isin(cls, self._class_ids)
        if not keep.any():
            return []
        pred, cls, conf = pred[keep], cls[keep], conf[keep]

        # (cx, cy, bw, bh) in letterbox space -> (x, y, bw, bh) in frame space
        cx, cy, bw, bh = (pred[:, i] for i in range(4))
        x = (cx - bw / 2 - left) / r
        y = (cy - bh / 2 - top) / r
        boxes = np.stack([x, y, bw / r, bh / r], axis=1)

        if hasattr(cv2.dnn, "NMSBoxesBatched"):
            idx = cv2.dnn.NMSBoxesBatched(
                boxes.tolist(), conf.tolist(), cls.tolist(), confidence, self.iou
            )
        else:
            idx = cv2.dnn.NMSBoxes(boxes.tolist(), conf.tolist(), confidence, self.iou)

        detections = []
        for i in np.array(idx).reshape(-1):
            bx, by, bw_, bh_ = boxes[i]
            x1 = int(max(0, min(w - 1, bx)))
            y1 = int(max(0, min(h - 1, by)))
            x2 = int(max(0, min(w - 1, bx + bw_)))
            y2 = int(max(0, min(h - 1, by + bh_)))
            detections.append(
                {
                    "class_id": int(cls[i]),
                    "vehicle_type": VEHICLES[int(cls[i])],
                    "confidence": round(float(conf[i]), 4),
                    "bbox": [x1, y1, x2, y2],
                }
            )
        return detections
