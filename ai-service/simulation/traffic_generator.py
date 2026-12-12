import random


class TrafficGenerator:

    def __init__(self, traci):
        self.traci = traci
        self.vehicle_count = 0

    def generate_vehicle(
        self,
        route_id,
        vehicle_type="DEFAULT_VEHTYPE",
        depart=None
    ):

        vehicle_id = f"vehicle_{self.vehicle_count}"

        if depart is None:
            depart = "now"

        try:
            self.traci.vehicle.add(
                vehID=vehicle_id,
                routeID=route_id,
                typeID=vehicle_type,
                depart=depart
            )

            self.vehicle_count += 1

            return vehicle_id

        except Exception as error:
            print(f"Vehicle generation failed: {error}")
            return None

    def generate_traffic(
        self,
        route_id,
        number_of_vehicles,
        vehicle_type="DEFAULT_VEHTYPE"
    ):

        generated = []

        for _ in range(number_of_vehicles):

            vehicle_id = self.generate_vehicle(
                route_id,
                vehicle_type
            )

            if vehicle_id:
                generated.append(vehicle_id)

        return generated

    def generate_random_traffic(
        self,
        route_ids,
        number_of_vehicles
    ):

        if not route_ids:
            raise ValueError("At least one route is required")

        generated = []

        for _ in range(number_of_vehicles):

            route_id = random.choice(route_ids)

            vehicle_id = self.generate_vehicle(
                route_id
            )

            if vehicle_id:
                generated.append(vehicle_id)

        return generated