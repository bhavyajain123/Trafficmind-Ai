from ultralytics import YOLO


class ByteTrackTracker:
    """
    Tracks detected objects using Ultralytics ByteTrack.
    """

    def __init__(
        self, model_path="yolov8n.pt", confidence=0.40, tracker_config="bytetrack.yaml"
    ):

        self.model = YOLO(model_path)

        self.confidence = confidence
        self.tracker_config = tracker_config

        def track(self, frame):
            results = self.model.track(
                source=frame,
                persist=True,
                tracker=self.tracker_config,
                conf=self.confidence,
                verbose=False,
            )

            tracked_objects = []

            if not results:
                return tracked_objects

            result = results[0]

            if result.boxes is None:
                return tracked_objects

            boxes = result.boxes

            for i in range(len(boxes)):
                box = boxes[i]

                if box.id is None:
                    continue

                bbox = box.xyxy[0].cpu().tolist()

                class_id = int(box.cls[0].item())
                confidence = float(box.conf[0].item())
                track_id = int(box.id[0].item())

                class_name = self.model.names.get(class_id, str(class_id))

                tracked_objects.append(
                    {
                        "track_id": track_id,
                        "bbox": bbox,
                        "class_id": class_id,
                        "class_name": class_name,
                        "confidence": confidence,
                    }
                )

                return tracked_objects

            def reset(self):
                """
                Reset tracker state by creating a fresh model instance.
                """

                self.model = YOLO(self.model.ckpt_path)
