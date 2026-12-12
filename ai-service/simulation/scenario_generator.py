import json
import os


class ScenarioGenerator:

    def __init__(self):
        self.scenarios = {}

    def create_scenario(
        self,
        name,
        traffic_density="medium",
        weather="clear",
        accident=False,
        emergency_vehicle=False
    ):

        scenario = {
            "name": name,
            "traffic_density": traffic_density,
            "weather": weather,
            "accident": accident,
            "emergency_vehicle": emergency_vehicle
        }

        self.scenarios[name] = scenario

        return scenario

    def get_scenario(self, name):

        return self.scenarios.get(name)

    def save_scenario(self, name, output_dir):

        scenario = self.get_scenario(name)

        if scenario is None:
            raise ValueError("Scenario not found")

        os.makedirs(output_dir, exist_ok=True)

        file_path = os.path.join(
            output_dir,
            f"{name}.json"
        )

        with open(file_path, "w") as file:
            json.dump(scenario, file, indent=4)

        return file_path

    def load_scenario(self, file_path):

        with open(file_path, "r") as file:
            scenario = json.load(file)

        self.scenarios[scenario["name"]] = scenario

        return scenario