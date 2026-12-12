import cv2
import numpy as np


class ImageNormalization:
    @staticmethod
    def normalize_0_1(image):
        return image.astype(np.float32) / 255.0

    @staticmethod
    def normalize_minus1_1(image):
        return image.astype(np.float32) / 127.5 - 1.0

    @staticmethod
    def convert_bgr_to_rgb(image):
        return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    def preprocess_for_model(self, image, target_size=(640, 640)):
        image = cv2.resize(image, target_size)
        return self.normalize_0_1(self.convert_bgr_to_rgb(image))
