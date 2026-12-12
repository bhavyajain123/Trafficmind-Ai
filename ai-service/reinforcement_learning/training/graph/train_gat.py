import argparse
import os
import torch
import torch.nn.functional as F

from torch_geometric.nn import GATConv


class TrafficGAT(torch.nn.Module):

    def __init__(
        self,
        input_channels,
        hidden_channels=32,
        output_channels=1
    ):
        super().__init__()

        self.conv1 = GATConv(
            input_channels,
            hidden_channels,
            heads=4,
            dropout=0.2
        )

        self.conv2 = GATConv(
            hidden_channels * 4,
            output_channels,
            heads=1,
            concat=False,
            dropout=0.2
        )

    def forward(self, x, edge_index):

        x = self.conv1(x, edge_index)
        x = F.elu(x)

        x = self.conv2(x, edge_index)

        return x


def train_gat(
    data_path,
    output_path,
    epochs=100
):

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    data = torch.load(
        data_path,
        map_location=device,
        weights_only=False
    )

    if data.train_mask is None:
        raise ValueError("Graph must contain train_mask")

    model = TrafficGAT(
        input_channels=data.num_node_features
    ).to(device)

    data = data.to(device)

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=0.001,
        weight_decay=0.0005
    )

    for epoch in range(epochs):

        model.train()

        optimizer.zero_grad()

        predictions = model(
            data.x,
            data.edge_index
        )

        targets = data.y.reshape(-1, 1)

        loss = F.mse_loss(
            predictions[data.train_mask],
            targets[data.train_mask]
        )

        loss.backward()
        optimizer.step()

        if (epoch + 1) % 10 == 0:
            print(
                f"Epoch {epoch + 1}/{epochs}, "
                f"Loss: {loss.item():.4f}"
            )

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    torch.save(
        {
            "model_state_dict": model.state_dict(),
            "input_channels": data.num_node_features,
            "hidden_channels": 32,
            "output_channels": 1
        },
        output_path
    )

    print("GAT training completed")
    print("Model saved:", output_path)

    return model


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data",
        default="data/graph/traffic_graph.pt"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/gat_model.pth"
    )

    parser.add_argument(
        "--epochs",
        type=int,
        default=100
    )

    args = parser.parse_args()

    train_gat(
        args.data,
        args.output,
        args.epochs
    )