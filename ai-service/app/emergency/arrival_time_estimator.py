
class ArrivalTimeEstimator:

    def __init__(self, minimum_speed=5):
        self.minimum_speed = minimum_speed

    def estimate(
        self,
        distance_km,
        speed_kmph,
        traffic_delay=0
    ):

        distance_km = float(distance_km)
        speed_kmph = float(speed_kmph)
        traffic_delay = float(traffic_delay)

        if distance_km < 0:
            raise ValueError("Distance cannot be negative.")

        if speed_kmph < 0:
            raise ValueError("Speed cannot be negative.")

        if traffic_delay < 0:
            raise ValueError("Traffic delay cannot be negative.")

        effective_speed = max(
            speed_kmph,
            self.minimum_speed
        )

        travel_time_minutes = (
            distance_km / effective_speed
        ) * 60

        total_time = travel_time_minutes + traffic_delay

        return {
            "distance_km": distance_km,
            "speed_kmph": float(effective_speed),
            "travel_time_minutes": round(
                travel_time_minutes, 2
            ),
            "traffic_delay_minutes": traffic_delay,
            "estimated_arrival_minutes": round(
                total_time, 2
            )
        }

    def estimate_from_route(
        self,
        route_distance,
        average_speed=30
    ):

        return self.estimate(
            distance_km=route_distance,
            speed_kmph=average_speed
        )
