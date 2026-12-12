
import math


class EmergencyTracker:

    def __init__(self):
        self.vehicles = {}

    def update_vehicle(
        self,
        vehicle_id,
        vehicle_type,
        latitude,
        longitude,
        speed=0
    ):

        latitude = float(latitude)
        longitude = float(longitude)
        speed = float(speed)

        if not -90 <= latitude <= 90:
            raise ValueError("Invalid latitude.")

        if not -180 <= longitude <= 180:
            raise ValueError("Invalid longitude.")

        if speed < 0:
            raise ValueError("Speed cannot be negative.")

        self.vehicles[vehicle_id] = {
            "vehicle_id": vehicle_id,
            "type": vehicle_type,
            "latitude": latitude,
            "longitude": longitude,
            "speed": speed
        }

        return self.vehicles[vehicle_id]

    def get_vehicle(self, vehicle_id):
        return self.vehicles.get(vehicle_id)

    def remove_vehicle(self, vehicle_id):
        return self.vehicles.pop(vehicle_id, None)

    def get_all_vehicles(self):
        return list(self.vehicles.values())

    @staticmethod
    def calculate_distance(lat1, lon1, lat2, lon2):

        radius = 6371

        lat1 = math.radians(lat1)
        lat2 = math.radians(lat2)

        delta_lat = lat2 - lat1
        delta_lon = math.radians(lon2 - lon1)

        a = (
            math.sin(delta_lat / 2) ** 2
            + math.cos(lat1)
            * math.cos(lat2)
            * math.sin(delta_lon / 2) ** 2
        )

        return 2 * radius * math.asin(
            math.sqrt(a)
        )

    def get_nearest_vehicle(self, latitude, longitude):

        nearest = None
        minimum_distance = float("inf")

        for vehicle in self.vehicles.values():

            distance = self.calculate_distance(
                latitude,
                longitude,
                vehicle["latitude"],
                vehicle["longitude"]
            )

            if distance < minimum_distance:
                minimum_distance = distance
                nearest = vehicle

        if nearest is None:
            return None

        return {
            "vehicle": nearest,
            "distance_km": minimum_distance
        }
