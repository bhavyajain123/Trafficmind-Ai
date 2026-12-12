import cv2
import numpy as np


class LaneDetector:
    def __init__(self):
        self.canny_low = 50
        self.canny_high = 150

    def preprocess(self, frame):

        if frame is None:
            raise ValueError("Frame cannot be empty")

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        blurred = cv2.GaussianBlur(gray, (5, 5), 0)

        edges = cv2.Canny(blurred, self.canny_low, self.canny_high)

        return edges

    def region_of_interest(self, edges):

        height, width = edges.shape

        mask = np.zeros_like(edges)

        polygon = np.array(
            [
                [
                    (int(width * 0.05), height),
                    (int(width * 0.40), int(height * 0.55)),
                    (int(width * 0.60), int(height * 0.55)),
                    (int(width * 0.95), height),
                ]
            ],
            dtype=np.int32,
        )

        cv2.fillPoly(mask, polygon, 255)

        return cv2.bitwise_and(edges, mask)

    def detect_lanes(self, frame):

        edges = self.preprocess(frame)

        roi = self.region_of_interest(edges)

        lines = cv2.HoughLinesP(
            roi,
            rho=1,
            theta=np.pi / 180,
            threshold=40,
            minLineLength=40,
            maxLineGap=100,
        )

        detected_lines = []

        if lines is not None:
            for line in lines:
                x1, y1, x2, y2 = line[0]

                detected_lines.append(
                    {"start": [int(x1), int(y1)], "end": [int(x2), int(y2)]}
                )

        return detected_lines

    def annotate(self, frame, lanes):

        output = frame.copy()

        for lane in lanes:
            start = tuple(lane["start"])
            end = tuple(lane["end"])

            cv2.line(output, start, end, (0, 255, 0), 3)

        return output
