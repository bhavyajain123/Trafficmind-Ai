import cv2


class VideoReader:
    def __init__(self, source):
        self.source = source
        self.capture = None

    def open(self):
        if self.capture is None:
            self.capture = cv2.VideoCapture(self.source)
        if not self.capture.isOpened():
            raise RuntimeError(f"Cannot open video source: {self.source}")
        return self

    def read(self):
        self.open()
        ok, frame = self.capture.read()
        return frame if ok else None

    def frames(self):
        self.open()
        while True:
            frame = self.read()
            if frame is None:
                break
            yield frame

    def release(self):
        if self.capture is not None:
            self.capture.release()
            self.capture = None

    def __enter__(self):
        return self.open()

    def __exit__(self, *_):
        self.release()
