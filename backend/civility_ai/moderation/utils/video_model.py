import cv2
from PIL import Image
from .image_model import analyze_image_content


def extract_frames(video_path, interval=3):
    frames = []

    cap = cv2.VideoCapture(video_path)

    if not cap.isOpened():
        raise Exception("Error opening video file")

    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_interval = int(fps * interval)

    frame_count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % frame_interval == 0:
            # Convert BGR → RGB
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            image = Image.fromarray(frame_rgb)
            frames.append(image)

        frame_count += 1

    cap.release()
    return frames


def analyze_video_content(video_path):
    frames = extract_frames(video_path, interval=3)

    results = []

    for frame in frames:
        result = analyze_image_content(frame)
        results.append(result)

    return results