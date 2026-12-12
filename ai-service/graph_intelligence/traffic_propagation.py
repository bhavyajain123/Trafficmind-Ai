class TrafficPropagation:

    def __init__(self, graph, decay=0.5):

        self.graph = graph
        self.decay = decay

    def propagate(self, initial_traffic, steps=3):

        traffic = {
            node: float(initial_traffic.get(node, 0))
            for node in self.graph.get_nodes()
        }

        history = [traffic.copy()]

        for _ in range(steps):

            next_traffic = traffic.copy()

            for node in self.graph.get_nodes():

                neighbors = self.graph.get_neighbors(node)

                if not neighbors:
                    continue

                share = (
                    traffic[node]
                    * self.decay
                    / len(neighbors)
                )

                next_traffic[node] -= (
                    traffic[node] * self.decay
                )

                for neighbor in neighbors:

                    next_traffic[neighbor] += share

            traffic = next_traffic

            history.append(traffic.copy())

        return {
            "final_traffic": traffic,
            "history": history
        }