import torch
import torch.nn as nn
import torch.nn.functional as F


class GraphNeuralNetwork(nn.Module):

    def __init__(
        self,
        input_features,
        hidden_features,
        output_features
    ):

        super().__init__()

        self.layer1 = nn.Linear(
            input_features,
            hidden_features
        )

        self.layer2 = nn.Linear(
            hidden_features,
            output_features
        )

    def normalize_adjacency(self, adjacency):

        identity = torch.eye(
            adjacency.size(0),
            device=adjacency.device
        )

        adjacency = adjacency + identity

        degree = adjacency.sum(dim=1)

        degree_inv = torch.pow(
            degree.clamp(min=1),
            -0.5
        )

        diagonal = torch.diag(degree_inv)

        return diagonal @ adjacency @ diagonal

    def forward(self, features, adjacency):

        adjacency = self.normalize_adjacency(
            adjacency
        )

        hidden = self.layer1(features)

        hidden = adjacency @ hidden

        hidden = F.relu(hidden)

        output = self.layer2(hidden)

        output = adjacency @ output

        return output