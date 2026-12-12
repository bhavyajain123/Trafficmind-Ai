from app.graph_intelligence.junction_graph import (
    JunctionGraph
)


class GraphBuilder:

    def __init__(self):

        self.graph = JunctionGraph()

    def build(self, road_network):

        self.graph = JunctionGraph()

        for junction_id, details in (
            road_network.junctions.items()
        ):

            self.graph.add_node(
                junction_id,
                features={
                    "latitude": details.get("latitude"),
                    "longitude": details.get("longitude")
                }
            )

        for road in road_network.roads.values():

            self.graph.add_edge(
                road["start"],
                road["end"],
                road["distance"]
            )

        return self.graph

    def get_graph(self):

        return self.graph