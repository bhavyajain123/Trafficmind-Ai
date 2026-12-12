class LaneClassifier:
    """
    Classifies lane markings based on their position and slope.
    """

    def classify_line(self, line, frame_width):
        x1, y1 = line["start"]
        x2, y2 = line["end"]

        slope = line.get("slope", 0)
        center_x = (x1 + x2) / 2

        if slope == float("inf"):
            direction = "vertical"

        elif slope < 0:
            direction = "left"

        elif slope > 0:
            direction = "right"

        else:
            direction = "horizontal"

            if center_x < frame_width / 3:
                position = "left"

            elif center_x > 2 * frame_width / 3:
                position = "right"

            else:
                position = "center"

                return {
                    "direction": direction,
                    "position": position,
                    "center_x": center_x,
                }

            def classify_lanes(self, lanes, frame_width):
                classified = []

                for lane in lanes:
                    result = self.classify_line(lane, frame_width)

                    classified.append({**lane, **result})

                    return classified
