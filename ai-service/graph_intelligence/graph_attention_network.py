import torch
import torch.nn as nn
import torch.nn.functional as F


class GraphAttentionLayer(nn.Module):

    def __init__(
        self,
        input_features,
        output_features,
        dropout=0.2
    ):

        super().__init__()

        self.linear = nn.Linear(
            input_features,
            output_features,
            bias=False
        )

        self.attention = nn.Linear(
            output_features * 2,
            1,
            bias=False
        )

        self.dropout = dropout

    def forward(self, features, adjacency):

        transformed = self.linear(features)

        node_count = transformed.size(0)

        left = transformed.unsqueeze(1).expand(
            node_count,
            node_count,
            -1
        )

        right = transformed.unsqueeze(0).expand(
            node_count,
            node_count,
            -1
        )

        combined = torch.cat(
            [left, right],
            dim=-1
        )

        scores = F.leaky_relu(
            self.attention(combined).squeeze(-1)
        )

        mask = adjacency > 0

        scores = scores.masked_fill(
            ~mask,
            float("-inf")
        )

        weights = F.softmax(
            scores,
            dim=1
        )

        weights = F.dropout(
            weights,
            p=self.dropout,
            training=self.training
        )

        output = weights @ transformed

        return F.elu(output)


class GraphAttentionNetwork(nn.Module):

    def __init__(
        self,
        input_features,
        hidden_features,
        output_features
    ):

        super().__init__()

        self.attention_layer = GraphAttentionLayer(
            input_features,
            hidden_features
        )

        self.output_layer = nn.Linear(
            hidden_features,
            output_features
        )

    def forward(self, features, adjacency):

        hidden = self.attention_layer(
            features,
            adjacency
        )

        output = self.output_layer(hidden)

        return output