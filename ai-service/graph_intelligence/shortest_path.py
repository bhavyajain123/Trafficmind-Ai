import heapq


class ShortestPathFinder:

    def __init__(self, graph):

        self.graph = graph

    def find_path(self, start, destination):

        adjacency = self.graph.get_adjacency_dict()

        if start not in adjacency:
            raise ValueError("Start junction not found.")

        if destination not in adjacency:
            raise ValueError("Destination junction not found.")

        distances = {
            node: float("inf")
            for node in adjacency
        }

        previous = {}

        distances[start] = 0

        queue = [(0, start)]

        while queue:

            current_distance, current_node = (
                heapq.heappop(queue)
            )

            if current_distance > distances[current_node]:
                continue

            if current_node == destination:
                break

            for neighbor, weight in (
                adjacency[current_node].items()
            ):

                if weight < 0:
                    raise ValueError(
                        "Dijkstra requires non-negative weights."
                    )

                new_distance = current_distance + weight

                if new_distance < distances.get(
                    neighbor, float("inf")
                ):

                    distances[neighbor] = new_distance
                    previous[neighbor] = current_node

                    heapq.heappush(
                        queue,
                        (new_distance, neighbor)
                    )

        if distances[destination] == float("inf"):

            return {
                "path": [],
                "distance": float("inf")
            }

        path = []
        current = destination

        while current != start:

            path.append(current)
            current = previous[current]

        path.append(start)
        path.reverse()

        return {
            "path": path,
            "distance": distances[destination]
        }