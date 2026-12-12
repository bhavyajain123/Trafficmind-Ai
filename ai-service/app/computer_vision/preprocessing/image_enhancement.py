import cv2
import numpy as np


class ImageEnhancement:
    @staticmethod
    def denoise(image, strength=5):
        return (
            cv2.fastNlMeansDenoisingColored(image, None, strength, strength, 7, 21)
            if image.ndim == 3
            else cv2.fastNlMeansDenoising(image, None, strength, 7, 21)
        )

    @staticmethod
    def improve_contrast(image, clip_limit=2.0, grid_size=(8, 8)):
        if image.ndim == 2:
            clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=grid_size)
            return clahe.apply(image)
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        lab[:, :, 0] = cv2.createCLAHE(
            clipLimit=clip_limit, tileGridSize=grid_size
        ).apply(lab[:, :, 0])
        return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

    @staticmethod
    def sharpen(image):
        kernel = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32)
        return cv2.filter2D(image, -1, kernel)

    def enhance(self, image):
        return self.improve_contrast(self.denoise(image))
