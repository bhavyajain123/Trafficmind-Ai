import argparse
import os
import numpy as np
import pandas as pd
import torch
import torch.nn as nn

from torch.utils.data import DataLoader, TensorDataset


class TrafficTransformer(nn.Module):

    def __init__(
        self,
        input_size,
        d_model=64,
        num_heads=4,
        num_layers=2
    ):

        super().__init__()

        self.input_projection = nn.Linear(
            input_size,
            d_model
        )

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=num_heads,
            batch_first=True
        )

        self.encoder = nn.TransformerEncoder(
            encoder_layer,
            num_layers=num_layers
        )

        self.output_layer = nn.Linear(
            d_model,
            1
        )

    def forward(self, x):

        x = self.input_projection(x)

        encoded = self.encoder(x)

        return self.output_layer(
            encoded[:, -1, :]
        )


def create_sequences(data, target_index, sequence_length):

    X, y = [], []

    for i in range(sequence_length, len(data)):

        X.append(data[i-sequence_length:i])
        y.append(data[i, target_index])

    return (
        np.asarray(X, dtype=np.float32),
        np.asarray(y, dtype=np.float32).reshape(-1, 1)
    )


def train_transformer(
    data_path,
    target_column="traffic_count",
    epochs=30,
    sequence_length=24
):

    data = pd.read_csv(data_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    data = data.select_dtypes(include=[np.number]).dropna()

    values = data.to_numpy(dtype=np.float32)

    target_index = data.columns.get_loc(target_column)

    X, y = create_sequences(
        values,
        target_index,
        sequence_length
    )

    if len(X) == 0:
        raise ValueError("Not enough data for sequences")

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    dataset = TensorDataset(
        torch.tensor(X),
        torch.tensor(y)
    )

    loader = DataLoader(
        dataset,
        batch_size=32,
        shuffle=True
    )

    model = TrafficTransformer(
        input_size=X.shape[2]
    ).to(device)

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=0.001
    )

    criterion = nn.MSELoss()

    for epoch in range(epochs):

        model.train()
        total_loss = 0

        for batch_X, batch_y in loader:

            batch_X = batch_X.to(device)
            batch_y = batch_y.to(device)

            optimizer.zero_grad()

            predictions = model(batch_X)

            loss = criterion(
                predictions,
                batch_y
            )

            loss.backward()
            optimizer.step()

            total_loss += loss.item()

        print(
            f"Epoch {epoch + 1}/{epochs}, "
            f"Loss: {total_loss / len(loader):.4f}"
        )

    output_path = "ml/artifacts/transformer_model.pth"

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    torch.save(
        {
            "model_state_dict": model.state_dict(),
            "input_size": X.shape[2],
            "sequence_length": sequence_length
        },
        output_path
    )

    print("Transformer training completed")

    return model


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--data",
        default="data/splits/train.csv"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    parser.add_argument(
        "--epochs",
        type=int,
        default=30
    )

    args = parser.parse_args()

    train_transformer(
        args.data,
        args.target,
        args.epochs
    )