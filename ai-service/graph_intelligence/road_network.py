class RoadNetwork:

    def __init__(self):

        self.junctions = {}
        self.roads = {}

    def add_junction(self, junction_id, latitude=None, longitude=None):

        self.junctions[junction_id] = {
            "id": junction_id,
            "latitude": latitude,
            "longitude": longitude,
            "neighbors": []
        }

    def add_road(
        self,
        road_id,
        start,
        end,
        distance,
        traffic=0
    ):

        if start not in self.junctions:
            raise ValueError("Start junction not found.")

        if end not in self.junctions:
            raise ValueError("End junction not found.")

        if distance <= 0:
            raise ValueError("Road distance must be positive.")

        self.roads[road_id] = {
            "start": start,
            "end": end,
            "distance": float(distance),
            "traffic": float(traffic)
        }

        self.junctions[start]["neighbors"].append(end)

    def get_neighbors(self, junction_id):

        if junction_id not in self.junctions:
            return []

        return self.junctions[junction_id]["neighbors"]

    def get_road(self, road_id):

        return self.roads.get(road_id)

    def get_network_summary(self):

        return {
            "total_junctions": len(self.junctions),
            "total_roads": len(self.roads)
        }