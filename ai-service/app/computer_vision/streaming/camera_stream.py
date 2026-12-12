from threading import Event

import cv2


class CameraStream:
    def __init__(self, source=0, reconnect=False):
        self.source = source
        self.reconnect = reconnect
        self.capture = None
        self.stopped = Event()

    def start(self):
        self.capture = cv2.VideoCapture(self.source)
        if not self.capture.isOpened():
            self.capture.release()
            self.capture = None
            raise RuntimeError(f"Unable to open camera: {self.source}")
        self.stopped.clear()
        return self

    def read(self):
        if self.capture is None:
            self.start()
        if self.stopped.is_set():
            return None
        ok, frame = self.capture.read()
        return frame if ok else None

    def stop(self):
        self.stopped.set()
        if self.capture is not None:
            self.capture.release()
            self.capture = None
