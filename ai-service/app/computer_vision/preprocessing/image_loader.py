import os

import cv2


class ImageLoader:
    def load_image(self, image_path):
        if not os.path.isfile(image_path):
            raise FileNotFoundError(f"Image not found: {image_path}")
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Unable to read image: {image_path}")
        return image

    def load_images_from_directory(
        self, directory, extensions=(".jpg", ".jpeg", ".png", ".webp")
    ):
        if not os.path.isdir(directory):
            raise NotADirectoryError(directory)
        images = []
        for filename in sorted(os.listdir(directory)):
            if filename.lower().endswith(extensions):
                image = cv2.imread(os.path.join(directory, filename))
                if image is not None:
                    images.append({"filename": filename, "image": image})
        return images

    @staticmethod
    def get_image_dimensions(image):
        h, w = image.shape[:2]
        return {
            "width": w,
            "height": h,
            "channels": image.shape[2] if image.ndim == 3 else 1,
        }
