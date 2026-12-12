class JunctionGraph:

    def __init__(self):

        self.graph = {}

    def add_node(self, junction_id, features=None):

        self.graph[junction_id] = {
            "features": features or {},
            "edges": {}
        }

    def add_edge(
        self,
        source,
        destination,
        weight=1.0
    ):

        if source not in self.graph:
            self.add_node(source)

        if destination not in self.graph:
            self.add_node(destination)

        self.graph[source]["edges"][destination] = float(weight)

    def get_neighbors(self, junction_id):

        if junction_id not in self.graph:
            return {}

        return self.graph[junction_id]["edges"]

    def get_nodes(self):

        return list(self.graph.keys())

    def get_edges(self):

        edges = []

        for source, data in self.graph.items():

            for destination, weight in data["edges"].items():

                edges.append({
                    "source": source,
                    "destination": destination,
                    "weight": weight
                })

        return edges

    def get_adjacency_dict(self):

        return {
            node: data["edges"].copy()
            for node, data in self.graph.items()
        }