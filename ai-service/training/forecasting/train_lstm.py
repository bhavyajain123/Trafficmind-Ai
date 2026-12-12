import argparse
import os
import numpy as np
import pandas as pd
import torch
import torch.nn as nn

from torch.utils.data import DataLoader, TensorDataset


class LSTMModel(nn.Module):

    def __init__(
        self,
        input_size,
        hidden_size=64,
        num_layers=2
    ):

        super().__init__()

        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=0.2 if num_layers > 1 else 0
        )

        self.fc = nn.Linear(hidden_size, 1)

    def forward(self, x):

        output, _ = self.lstm(x)

        return self.fc(output[:, -1, :])


def create_sequences(data, target_index, sequence_length):

    X, y = [], []

    for i in range(sequence_length, len(data)):

        X.append(data[i-sequence_length:i])

        y.append(data[i, target_index])

    return (
        np.asarray(X, dtype=np.float32),
        np.asarray(y, dtype=np.float32).reshape(-1, 1)
    )


def train_lstm(
    data_path,
    target_column="traffic_count",
    epochs=30,
    sequence_length=24
):

    data = pd.read_csv(data_path)

    if target_column not in data.columns:
        raise ValueError("Target column not found")

    data = data.select_dtypes(include=[np.number]).dropna()

    if target_column not in data.columns:
        raise ValueError("Target must be numeric")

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

    model = LSTMModel(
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

    output_path = "ml/artifacts/lstm_model.pth"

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

    print("LSTM training completed")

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

    train_lstm(
        args.data,
        args.target,
        args.epochs
    )