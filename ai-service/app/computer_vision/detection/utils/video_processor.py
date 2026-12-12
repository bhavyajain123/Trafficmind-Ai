from pathlib import Path

import cv2


class VideoProcessor:
    def __init__(self, frame_interval=1, max_frames=None):
        if frame_interval < 1:
            raise ValueError("frame_interval must be at least 1")
        self.frame_interval = frame_interval
        self.max_frames = max_frames

    def process(self, source, callback=None):
        cap = cv2.VideoCapture(
            str(source) if isinstance(source, (str, Path)) else source
        )
        if not cap.isOpened():
            raise ValueError(f"Unable to open video source: {source}")
        frames, index = [], 0
        try:
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                if index % self.frame_interval == 0:
                    result = callback(frame, index) if callback else frame
                    frames.append(result)
                    if self.max_frames and len(frames) >= self.max_frames:
                        break
                index += 1
        finally:
            cap.release()
        return frames

    @staticmethod
    def metadata(source):
        cap = cv2.VideoCapture(str(source))
        if not cap.isOpened():
            raise ValueError("Unable to open video")
        data = {
            "fps": cap.get(cv2.CAP_PROP_FPS),
            "frame_count": int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            "width": int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
        }
        cap.release()
        return data
