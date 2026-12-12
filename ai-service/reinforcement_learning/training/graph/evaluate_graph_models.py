import argparse
import torch
import torch.nn.functional as F

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

from torch_geometric.nn import GCNConv, GATConv


class TrafficGNN(torch.nn.Module):

    def __init__(
        self,
        input_channels,
        hidden_channels=64,
        output_channels=1
    ):
        super().__init__()

        self.conv1 = GCNConv(
            input_channels,
            hidden_channels
        )

        self.conv2 = GCNConv(
            hidden_channels,
            output_channels
        )

    def forward(self, x, edge_index):

        x = F.relu(
            self.conv1(x, edge_index)
        )

        return self.conv2(x, edge_index)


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

        x = F.elu(
            self.conv1(x, edge_index)
        )

        return self.conv2(x, edge_index)


def evaluate_model(
    model_type,
    model_path,
    data_path
):

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    data = torch.load(
        data_path,
        map_location=device,
        weights_only=False
    )

    if not hasattr(data, "test_mask"):
        raise ValueError("Graph must contain test_mask")

    if data.test_mask is None:
        raise ValueError("test_mask is empty")

    checkpoint = torch.load(
        model_path,
        map_location=device,
        weights_only=False
    )

    if model_type == "gnn":

        model = TrafficGNN(
            input_channels=checkpoint["input_channels"],
            hidden_channels=checkpoint["hidden_channels"],
            output_channels=checkpoint["output_channels"]
        )

    elif model_type == "gat":

        model = TrafficGAT(
            input_channels=checkpoint["input_channels"],
            hidden_channels=checkpoint["hidden_channels"],
            output_channels=checkpoint["output_channels"]
        )

    else:
        raise ValueError("Model must be gnn or gat")

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model = model.to(device)
    data = data.to(device)

    model.eval()

    with torch.no_grad():

        predictions = model(
            data.x,
            data.edge_index
        )

        targets = data.y.reshape(-1, 1)

        test_predictions = predictions[
            data.test_mask
        ].cpu().numpy().flatten()

        test_targets = targets[
            data.test_mask
        ].cpu().numpy().flatten()

    mae = mean_absolute_error(
        test_targets,
        test_predictions
    )

    rmse = mean_squared_error(
        test_targets,
        test_predictions
    ) ** 0.5

    r2 = r2_score(
        test_targets,
        test_predictions
    )

    print("\nGraph Model Evaluation")

    print("Model:", model_type.upper())
    print("MAE:", round(mae, 4))
    print("RMSE:", round(rmse, 4))
    print("R2 Score:", round(r2, 4))

    return {
        "model": model_type,
        "mae": mae,
        "rmse": rmse,
        "r2": r2
    }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model-type",
        choices=["gnn", "gat"],
        required=True
    )

    parser.add_argument(
        "--model",
        required=True
    )

    parser.add_argument(
        "--data",
        default="data/graph/traffic_graph.pt"
    )

    args = parser.parse_args()

    evaluate_model(
        args.model_type,
        args.model,
        args.data
    )