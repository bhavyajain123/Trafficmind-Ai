import numpy as np


class GRUTrafficModel:
    """Optional PyTorch GRU regressor. Import torch only when instantiated."""

    def __init__(self, input_size, hidden_size=64, num_layers=1, learning_rate=1e-3):
        try:
            import torch
            from torch import nn
        except ImportError as exc:
            raise ImportError("Install torch to use GRUTrafficModel") from exc

        class Network(nn.Module):
            def __init__(self):
                super().__init__()
                self.gru = nn.GRU(input_size, hidden_size, num_layers, batch_first=True)
                self.head = nn.Linear(hidden_size, 1)

            def forward(self, x):
                out, _ = self.gru(x)
                return self.head(out[:, -1, :]).squeeze(-1)

        self.torch = torch
        self.model = Network()
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=learning_rate)
        self.loss_fn = nn.MSELoss()

    def fit(self, X, y, epochs=20):
        torch = self.torch
        X = torch.as_tensor(np.asarray(X), dtype=torch.float32)
        y = torch.as_tensor(np.asarray(y), dtype=torch.float32)
        self.model.train()
        for _ in range(epochs):
            self.optimizer.zero_grad()
            loss = self.loss_fn(self.model(X), y)
            loss.backward()
            self.optimizer.step()
        return self

    def predict(self, X):
        self.model.eval()
        with self.torch.no_grad():
            return (
                self.model(
                    self.torch.as_tensor(np.asarray(X), dtype=self.torch.float32)
                )
                .cpu()
                .numpy()
            )
