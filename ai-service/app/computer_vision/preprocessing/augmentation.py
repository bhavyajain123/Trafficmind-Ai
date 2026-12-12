import cv2
import numpy as np


class ImageAugmentation:
    """Small deterministic augmentation helpers for training pipelines."""

    @staticmethod
    def horizontal_flip(image, probability=0.5, rng=None):
        rng = rng or np.random.default_rng()
        return cv2.flip(image, 1) if rng.random() < probability else image.copy()

    @staticmethod
    def adjust_brightness(image, factor=1.0):
        if factor < 0:
            raise ValueError("factor must be non-negative")
        return np.clip(image.astype(np.float32) * factor, 0, 255).astype(np.uint8)

    @staticmethod
    def rotate(image, angle_degrees=0):
        h, w = image.shape[:2]
        matrix = cv2.getRotationMatrix2D((w / 2, h / 2), angle_degrees, 1.0)
        return cv2.warpAffine(image, matrix, (w, h))

    def apply(self, image):
        return {
            "original": image.copy(),
            "flipped": self.horizontal_flip(image),
            "brightened": self.adjust_brightness(image, 1.1),
        }
