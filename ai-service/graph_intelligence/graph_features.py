import numpy as np


class GraphFeatures:

    def __init__(self, graph):

        self.graph = graph

    def calculate_degree(self):

        degree = {}

        for node in self.graph.get_nodes():

            degree[node] = len(
                self.graph.get_neighbors(node)
            )

        return degree

    def calculate_weighted_degree(self):

        weighted_degree = {}

        for node in self.graph.get_nodes():

            edges = self.graph.get_neighbors(node)

            weighted_degree[node] = float(
                sum(edges.values())
            )

        return weighted_degree

    def calculate_traffic_features(self, traffic_data):

        features = {}

        for node in self.graph.get_nodes():

            traffic = float(
                traffic_data.get(node, 0)
            )

            degree = len(
                self.graph.get_neighbors(node)
            )

            features[node] = [
                traffic,
                float(degree),
                traffic / max(degree, 1)
            ]

        return features

    def get_feature_matrix(self, traffic_data):

        features = self.calculate_traffic_features(
            traffic_data
        )

        nodes = self.graph.get_nodes()

        matrix = np.array(
            [features[node] for node in nodes],
            dtype=np.float32
        )

        return nodes, matrix