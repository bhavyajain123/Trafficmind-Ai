import json
import os

from mlops.registry.model_metadata import ModelMetadata
from mlops.registry.model_versioning import ModelVersioning


class ModelRegistry:
    def __init__(
            self,
            registry_path="ml/artifacts/model_registry.json"
    ):
        self.registry_path = registry_path
        self.version_manager = ModelVersioning()

        os.makedirs(
            os.path.dirname(registry_path) or ".",
            exist_ok=True
        )

        self.models = self.load_registry()

    def load_registry(self):
        if not os.path.exists(self.registry_path):
            return {}

        with open(self.registry_path, "r") as file:
            return json.load(file)

    def save_registry(self):
        with open(self.registry_path, "w") as file:
            json.dump(
                self.models,
                file,
                indent=4
            )

    def register_model(
            self,
            model_name,
            model_path,
            metrics=None,
            description=""
    ):
        if not os.path.isfile(model_path):
            raise FileNotFoundError(model_path)

        existing_versions = self.models.get(model_name, [])

        version = self.version_manager.next_version(existing_versions)

        metadata = ModelMetadata.create(
            model_name=model_name,
            version=version,
            model_path=model_path,
            metrics=metrics or {},
            description=description
        )

        self.models.setdefault(model_name, []).append(metadata)

        self.save_registry()

        print(f"Registered {model_name} version {version}")

        return metadata

    def get_model(self, model_name, version=None):
        versions = self.models.get(model_name, [])

        if not versions:
            return None

        if version is None:
            return versions[-1]

        for item in versions:
            if item["version"] == version:
                return item

        return None

    def list_models(self):
        return self.models


if __name__ == "__main__":
    registry = ModelRegistry()
    print(registry.list_models())