
import heapq


class EmergencyRouteOptimizer:

    def __init__(self, road_network):
        self.road_network = road_network

    def find_shortest_route(self, start, destination):

        if start not in self.road_network:
            raise ValueError("Start junction not found.")

        if destination not in self.road_network:
            raise ValueError("Destination junction not found.")

        distances = {
            node: float("inf")
            for node in self.road_network
        }

        previous = {}
        distances[start] = 0

        priority_queue = [(0, start)]

        while priority_queue:

            current_distance, current_node = heapq.heappop(
                priority_queue
            )

            if current_distance > distances[current_node]:
                continue

            if current_node == destination:
                break

            for neighbour, weight in self.road_network[current_node].items():

                weight = float(weight)

                if weight < 0:
                    raise ValueError("Road weights cannot be negative.")

                new_distance = current_distance + weight

                if new_distance < distances.get(
                    neighbour, float("inf")
                ):

                    distances[neighbour] = new_distance
                    previous[neighbour] = current_node

                    heapq.heappush(
                        priority_queue,
                        (new_distance, neighbour)
                    )

        if distances[destination] == float("inf"):
            return {
                "route": [],
                "distance": float("inf")
            }

        route = []
        current = destination

        while current != start:
            route.append(current)
            current = previous[current]

        route.append(start)
        route.reverse()

        return {
            "route": route,
            "distance": distances[destination]
        }
