import cv2
import numpy as np


class ImageResizer:
    def __init__(self, target_width=640, target_height=640):
        if target_width <= 0 or target_height <= 0:
            raise ValueError("Target dimensions must be positive")
        self.target_width = target_width
        self.target_height = target_height

    def resize(self, image):
        return cv2.resize(
            image,
            (self.target_width, self.target_height),
            interpolation=cv2.INTER_LINEAR,
        )

    def resize_keep_aspect_ratio(self, image):
        h, w = image.shape[:2]
        scale = min(self.target_width / w, self.target_height / h)
        return cv2.resize(
            image,
            (max(1, int(w * scale)), max(1, int(h * scale))),
            interpolation=cv2.INTER_LINEAR,
        )

    def resize_with_padding(self, image, pad_value=114):
        h, w = image.shape[:2]
        scale = min(self.target_width / w, self.target_height / h)
        nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
        resized = cv2.resize(image, (nw, nh), interpolation=cv2.INTER_LINEAR)
        shape = (
            (self.target_height, self.target_width)
            if image.ndim == 2
            else (self.target_height, self.target_width, image.shape[2])
        )
        canvas = np.full(shape, pad_value, dtype=image.dtype)
        x = (self.target_width - nw) // 2
        y = (self.target_height - nh) // 2
        canvas[y : y + nh, x : x + nw] = resized
        return canvas
