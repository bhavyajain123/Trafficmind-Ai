
class EmergencyPriority:

    def __init__(self):
        self.priority_scores = {
            "ambulance": 100,
            "fire_truck": 90,
            "firetruck": 90,
            "police": 80
        }

    def calculate_priority(
        self,
        vehicle_type,
        waiting_time=0,
        distance=0
    ):

        vehicle_type = str(vehicle_type).lower().strip()

        base_score = self.priority_scores.get(
            vehicle_type,
            0
        )

        waiting_bonus = min(
            max(float(waiting_time), 0) * 0.5,
            20
        )

        distance_bonus = max(
            0,
            20 - max(float(distance), 0)
        )

        return float(
            base_score + waiting_bonus + distance_bonus
        )

    def rank_emergencies(self, emergency_vehicles):

        ranked = []

        for vehicle in emergency_vehicles:

            score = self.calculate_priority(
                vehicle.get("type", "unknown"),
                vehicle.get("waiting_time", 0),
                vehicle.get("distance", 0)
            )

            ranked.append({
                **vehicle,
                "priority_score": score
            })

        return sorted(
            ranked,
            key=lambda item: item["priority_score"],
            reverse=True
        )

    def get_highest_priority(self, emergency_vehicles):

        ranked = self.rank_emergencies(emergency_vehicles)

        return ranked[0] if ranked else None
