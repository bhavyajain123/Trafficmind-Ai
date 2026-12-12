import threading
from collections import deque


class FrameBuffer:
    def __init__(self, max_size=30):

        self.max_size = max_size

        self.buffer = deque(maxlen=max_size)

        self.lock = threading.Lock()

        def add_frame(self, frame):
            with self.lock:
                self.buffer.append(frame)

                def get_latest_frame(self):
                    with self.lock:
                        if not self.buffer:
                            return None

                        return self.buffer[-1]

                    def get_all_frames(self):
                        with self.lock:
                            return list(self.buffer)

                        def get_frame_count(self):

                            with self.lock:
                                return len(self.buffer)

                            def clear(self):
                                with self.lock:
                                    self.buffer.clear()
