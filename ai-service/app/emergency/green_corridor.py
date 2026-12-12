
class GreenCorridor:

    def __init__(self):
        self.active_corridors = {}

    def create_corridor(
        self,
        vehicle_id,
        route,
        green_duration=30
    ):

        if not route:
            raise ValueError("Emergency route cannot be empty.")

        if green_duration <= 0:
            raise ValueError("Green duration must be positive.")

        corridor = {
            "vehicle_id": vehicle_id,
            "route": list(route),
            "green_duration": green_duration,
            "status": "active",
            "cleared_junctions": []
        }

        self.active_corridors[vehicle_id] = corridor

        return corridor

    def get_next_junction(self, vehicle_id):

        corridor = self.active_corridors.get(vehicle_id)

        if corridor is None:
            return None

        cleared = corridor["cleared_junctions"]

        for junction in corridor["route"]:
            if junction not in cleared:
                return junction

        return None

    def mark_junction_cleared(self, vehicle_id, junction_id):

        corridor = self.active_corridors.get(vehicle_id)

        if corridor is None:
            return False

        if junction_id not in corridor["route"]:
            return False

        if junction_id not in corridor["cleared_junctions"]:
            corridor["cleared_junctions"].append(junction_id)

        if len(corridor["cleared_junctions"]) == len(corridor["route"]):
            corridor["status"] = "completed"

        return True

    def release_corridor(self, vehicle_id):

        corridor = self.active_corridors.pop(
            vehicle_id,
            None
        )

        return corridor is not None

    def get_active_corridors(self):

        return list(self.active_corridors.values())
