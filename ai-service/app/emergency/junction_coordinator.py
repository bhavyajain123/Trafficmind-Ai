class JunctionCoordinator:

    def __init__(self):
        self.junctions = {}

    def register_junction(self, junction_id):
        if junction_id not in self.junctions:
            self.junctions[junction_id] = {
                "emergency_vehicle": None,
                "priority_active": False,
                "signal_action": "normal",
            }

    def assign_emergency(self, junction_id, vehicle_id):
        if junction_id not in self.junctions:
            raise ValueError("Junction is not registered.")

        self.junctions[junction_id]["emergency_vehicle"] = vehicle_id
        self.junctions[junction_id]["priority_active"] = True
        self.junctions[junction_id]["signal_action"] = "emergency_priority"

    def release_emergency(self, junction_id):
        if junction_id not in self.junctions:
            return False

        self.junctions[junction_id]["emergency_vehicle"] = None
        self.junctions[junction_id]["priority_active"] = False
        self.junctions[junction_id]["signal_action"] = "normal"

        return True

    def get_active_junctions(self):
        return {
            junction_id: details
            for junction_id, details in self.junctions.items()
            if details["priority_active"]
        }