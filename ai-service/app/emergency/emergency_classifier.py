class EmergencyClassifier:

    def __init__(self):
        self.vehicle_types = {
            "ambulance": ["ambulance", "medical_van"],
            "firetruck": ["fire_truck", "fire_engine"],
            "police": ["police", "police_car"]
        }

    def classify(self, detected_label):
        if not detected_label:
            return "unknown"

        label = detected_label.lower().strip()

        for vehicle_type, labels in self.vehicle_types.items():
            if label in labels:
                return vehicle_type

        return "normal"

    def is_emergency(self, detected_label):
        return self.classify(detected_label) in (
            "ambulance",
            "firetruck",
            "police"
        )

    def get_priority(self, vehicle_type):
        priorities = {
            "ambulance": 1,
            "firetruck": 2,
            "police": 3,
            "normal": 4
        }

        return priorities.get(vehicle_type, 5)