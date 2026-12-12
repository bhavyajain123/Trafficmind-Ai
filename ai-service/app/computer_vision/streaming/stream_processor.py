class StreamProcessor:
    def __init__(self, detector, tracker=None, density_estimator=None):
        self.detector = detector
        self.tracker = tracker
        self.density_estimator = density_estimator

    def process_frame(self, frame):
        detections = self.detector.detect(frame)
        tracked = self.tracker.update(detections) if self.tracker else detections
        density = (
            self.density_estimator.analyze(tracked) if self.density_estimator else None
        )
        annotated = (
            self.detector.annotate(frame, tracked)
            if hasattr(self.detector, "annotate")
            else frame
        )
        return {"detections": tracked, "density": density, "annotated_frame": annotated}
