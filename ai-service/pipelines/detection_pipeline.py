class DetectionPipeline:

    def __init__(
        self,
        detector,
        postprocessor=None
    ):

        self.detector = detector
        self.postprocessor = postprocessor

    def process_frame(self, frame):

        if frame is None:
            raise ValueError("Input frame is empty")

        detections = self.detector.detect(frame)

        if self.postprocessor is not None:

            detections = self.postprocessor.process(
                detections
            )

        return detections

    def process_video(self, frames):

        results = []

        for index, frame in enumerate(frames):

            detections = self.process_frame(frame)

            results.append({
                "frame_index": index,
                "detections": detections
            })

        return results