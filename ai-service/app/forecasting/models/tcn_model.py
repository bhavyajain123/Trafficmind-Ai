import numpy as np


class TCNTrafficModel:
    """Compact optional PyTorch temporal convolution regressor."""

    def __init__(self, input_channels, channels=32, learning_rate=1e-3):
        try:
            import torch
            from torch import nn
        except ImportError as exc:
            raise ImportError("Install torch to use TCNTrafficModel") from exc

        class Network(nn.Module):
            def __init__(self):
                super().__init__()
                self.net = nn.Sequential(
                    nn.Conv1d(input_channels, channels, 3, padding=2),
                    nn.ReLU(),
                    nn.Conv1d(channels, channels, 3, padding=2),
                    nn.ReLU(),
                    nn.AdaptiveAvgPool1d(1),
                    nn.Flatten(),
                    nn.Linear(channels, 1),
                )

            def forward(self, x):
                return self.net(x).squeeze(-1)

        self.torch = torch
        self.model = Network()
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=learning_rate)
        self.loss_fn = nn.MSELoss()

    def fit(self, X, y, epochs=20):
        t = self.torch
        X = t.as_tensor(np.asarray(X), dtype=t.float32)
        y = t.as_tensor(np.asarray(y), dtype=t.float32)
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
