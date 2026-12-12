from deep_sort_realtime.deepsort_tracker import DeepSort


class DeepSortTracker:
    """
    Tracks objects using DeepSORT.
    """

    def __init__(self, max_age=30, n_init=3, max_iou_distance=0.7):

        self.tracker = DeepSort(
            max_age=max_age, n_init=n_init, max_iou_distance=max_iou_distance
        )

        def track(self, detections, frame):

            raw_detections = []

            for detection in detections:
                x1, y1, x2, y2 = detection["bbox"]

                width = x2 - x1
                height = y2 - y1

                confidence = detection["confidence"]
                class_name = detection["class_name"]

                raw_detections.append(([x1, y1, width, height], confidence, class_name))

                tracks = self.tracker.update_tracks(raw_detections, frame=frame)

                tracked_objects = []

                for track in tracks:
                    if not track.is_confirmed():
                        continue
                    if track.time_since_update > 1:
                        continue
                    bbox = track.to_ltrb()

                    tracked_objects.append(
                        {
                            "track_id": int(track.track_id),
                            "bbox": [float(value) for value in bbox],
                            "class_name": track.get_det_class(),
                            "confidence": track.get_det_conf(),
                        }
                    )

                    return tracked_objects
