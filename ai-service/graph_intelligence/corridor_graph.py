class CorridorGraph:

    def __init__(self):

        self.corridors = {}

    def add_corridor(
        self,
        corridor_id,
        junctions,
        road_distances=None
    ):

        if len(junctions) < 2:
            raise ValueError(
                "A corridor requires at least two junctions."
            )

        if road_distances is None:
            road_distances = [
                1.0
                for _ in range(len(junctions) - 1)
            ]

        if len(road_distances) != len(junctions) - 1:
            raise ValueError(
                "Road distances must match corridor segments."
            )

        self.corridors[corridor_id] = {
            "junctions": list(junctions),
            "road_distances": list(road_distances),
            "total_distance": float(
                sum(road_distances)
            )
        }

        return self.corridors[corridor_id]

    def get_corridor(self, corridor_id):

        return self.corridors.get(corridor_id)

    def get_junctions(self, corridor_id):

        corridor = self.get_corridor(corridor_id)

        if corridor is None:
            return []

        return corridor["junctions"]

    def get_total_distance(self, corridor_id):

        corridor = self.get_corridor(corridor_id)

        if corridor is None:
            return 0.0

        return corridor["total_distance"]

    def find_corridors_by_junction(self, junction_id):

        results = []

        for corridor_id, corridor in self.corridors.items():

            if junction_id in corridor["junctions"]:
                results.append(corridor_id)

        return results
    