import os
import pandas as pd


class DataIngestion:

    def load_csv(self, file_path):

        if not os.path.exists(file_path):
            raise FileNotFoundError(file_path)

        return pd.read_csv(file_path)

    def load_json(self, file_path):

        if not os.path.exists(file_path):
            raise FileNotFoundError(file_path)

        return pd.read_json(file_path)

    def load_image_paths(self, directory):

        if not os.path.isdir(directory):
            raise NotADirectoryError(directory)

        extensions = (".jpg", ".jpeg", ".png")

        image_paths = []

        for file_name in os.listdir(directory):

            if file_name.lower().endswith(extensions):

                image_paths.append(
                    os.path.join(directory, file_name)
                )

        return sorted(image_paths)

    def load_dataset(self, file_path):

        extension = os.path.splitext(file_path)[1].lower()

        if extension == ".csv":
            return self.load_csv(file_path)

        elif extension == ".json":
            return self.load_json(file_path)

        else:
            raise ValueError(
                "Unsupported file format"
            )