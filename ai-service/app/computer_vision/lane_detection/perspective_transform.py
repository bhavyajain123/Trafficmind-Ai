import cv2
import numpy as np


class PerspectiveTransform:
    def __init__(self, source_points, destination_points):
        self.source_points = np.float32(source_points)
        self.destination_points = np.float32(destination_points)
        if self.source_points.shape != (4, 2) or self.destination_points.shape != (
            4,
            2,
        ):
            raise ValueError(
                "Perspective transform requires four source and destination points"
            )
        self.matrix = cv2.getPerspectiveTransform(
            self.source_points, self.destination_points
        )

    def transform(self, frame, output_size=None):
        if frame is None:
            raise ValueError("frame cannot be empty")
        h, w = frame.shape[:2]
        return cv2.warpPerspective(frame, self.matrix, output_size or (w, h))

    def inverse_transform(self, frame, output_size=None):
        if frame is None:
            raise ValueError("frame cannot be empty")
        h, w = frame.shape[:2]
        return cv2.warpPerspective(
            frame, np.linalg.inv(self.matrix), output_size or (w, h)
        )

    def transform_point(self, point):
        points = np.array([[point]], dtype=np.float32)
        transformed = cv2.perspectiveTransform(points, self.matrix)
        return tuple(float(v) for v in transformed[0][0])
