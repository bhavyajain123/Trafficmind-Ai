import numpy as np


class TransformerTrafficModel:
    """Optional PyTorch Transformer encoder for sequence-shaped input (N,T,F)."""

    def __init__(
        self, input_size, d_model=64, nhead=4, num_layers=2, learning_rate=1e-3
    ):
        try:
            import torch
            from torch import nn
        except ImportError as exc:
            raise ImportError("Install torch to use TransformerTrafficModel") from exc

        class Network(nn.Module):
            def __init__(self):
                super().__init__()
                self.projection = nn.Linear(input_size, d_model)
                layer = nn.TransformerEncoderLayer(
                    d_model=d_model, nhead=nhead, batch_first=True
                )
                self.encoder = nn.TransformerEncoder(layer, num_layers=num_layers)
                self.head = nn.Linear(d_model, 1)

            def forward(self, x):
                return self.head(self.encoder(self.projection(x))[:, -1, :]).squeeze(-1)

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
