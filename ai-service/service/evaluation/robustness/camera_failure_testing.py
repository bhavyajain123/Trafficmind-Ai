import argparse
import cv2


def test_camera_failure(
    video_path,
    failure_start=5,
    failure_duration=3
):

    cap = cv2.VideoCapture(video_path)

    if not cap.isOpened():
        raise RuntimeError("Unable to open video source")

    fps = cap.get(cv2.CAP_PROP_FPS)

    if fps <= 0:
        fps = 30

    frame_number = 0
    normal_frames = 0
    failed_frames = 0
    recovered_frames = 0

    failure_end = failure_start + failure_duration

    while True:

        success, frame = cap.read()

        if not success:
            break

        current_time = frame_number / fps

        if failure_start <= current_time < failure_end:

            failed_frames += 1

        else:

            if current_time >= failure_end:
                recovered_frames += 1
            else:
                normal_frames += 1

        frame_number += 1

    cap.release()

    total_frames = (
        normal_frames
        + failed_frames
        + recovered_frames
    )

    availability = (
        (normal_frames + recovered_frames) / total_frames * 100
        if total_frames > 0 else 0
    )

    print("Camera Failure Test Results")
    print("Normal Frames:", normal_frames)
    print("Failed Frames:", failed_frames)
    print("Recovered Frames:", recovered_frames)
    print("Stream Availability:", round(availability, 2), "%")

    return {
        "normal_frames": normal_frames,
        "failed_frames": failed_frames,
        "recovered_frames": recovered_frames,
        "availability_percentage": availability
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--video",
        required=True
    )

    parser.add_argument(
        "--failure-start",
        type=float,
        default=5
    )

    parser.add_argument(
        "--failure-duration",
        type=float,
        default=3
    )

    args = parser.parse_args()

    test_camera_failure(
        args.video,
        args.failure_start,
        args.failure_duration
    )