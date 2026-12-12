import os

import cv2


class FrameExtractor:
    def extract_frames(self, video_path, output_directory, interval=30):

        if interval <= 0:
            raise ValueError("Interval must be greater than zero")

        os.makedirs(output_directory, exist_ok=True)

        capture = cv2.VideoCapture(video_path)

        if not capture.isOpened():
            raise ValueError(f"Unable to open video:{video_path}")

        frame_number = 0
        extracted_count = 0

        try:
            while True:
                success, frame = capture.read()

                if not success:
                    break
                if frame_number % interval == 0:
                    filename = f"frame_(frame_number:06d).jpg"

                    output_path = os.path.join(output_directory, filename)

                    saved = cv2.imwrite(output_path, frame)

                    if saved:
                        extracted_count += 1

                        frame_number += 1

        finally:
            capture.release()

            return {
                "total_frames": frame_number,
                "extracted_frames": extracted_count,
                "output_directory": output_directory,
            }
