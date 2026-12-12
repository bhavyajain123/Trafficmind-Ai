import torch


class Trainer:

    def __init__(
        self,
        model,
        optimizer,
        criterion,
        device=None,
        callbacks=None
    ):

        self.model = model
        self.optimizer = optimizer
        self.criterion = criterion

        self.device = device or (
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.model.to(self.device)

        self.callbacks = callbacks or []

        self.history = {
            "train_loss": [],
            "val_loss": []
        }

    def train_epoch(self, train_loader):

        self.model.train()

        total_loss = 0
        total_samples = 0

        for inputs, targets in train_loader:

            inputs = inputs.to(self.device)
            targets = targets.to(self.device)

            self.optimizer.zero_grad()

            predictions = self.model(inputs)

            loss = self.criterion(
                predictions,
                targets
            )

            loss.backward()
            self.optimizer.step()

            batch_size = inputs.size(0)

            total_loss += loss.item() * batch_size
            total_samples += batch_size

        return total_loss / max(total_samples, 1)

    def validate(self, val_loader):

        self.model.eval()

        total_loss = 0
        total_samples = 0

        with torch.no_grad():

            for inputs, targets in val_loader:

                inputs = inputs.to(self.device)
                targets = targets.to(self.device)

                predictions = self.model(inputs)

                loss = self.criterion(
                    predictions,
                    targets
                )

                batch_size = inputs.size(0)

                total_loss += loss.item() * batch_size
                total_samples += batch_size

        return total_loss / max(total_samples, 1)

    def fit(
        self,
        train_loader,
        val_loader=None,
        epochs=10
    ):

        for callback in self.callbacks:
            callback.on_train_begin()

        for epoch in range(epochs):

            train_loss = self.train_epoch(
                train_loader
            )

            val_loss = None

            if val_loader is not None:

                val_loss = self.validate(
                    val_loader
                )

            self.history["train_loss"].append(
                train_loss
            )

            self.history["val_loss"].append(
                val_loss
            )

            print(
                f"Epoch {epoch + 1}/{epochs} | "
                f"Train Loss: {train_loss:.4f}"
            )

            if val_loss is not None:
                print(f"Validation Loss: {val_loss:.4f}")

            logs = {
                "epoch": epoch + 1,
                "train_loss": train_loss,
                "val_loss": val_loss
            }

            stop_training = False

            for callback in self.callbacks:

                callback.on_epoch_end(
                    epoch + 1,
                    logs
                )

                if getattr(
                    callback,
                    "stop_training",
                    False
                ):
                    stop_training = True

            if stop_training:
                print("Training stopped by callback")
                break

        for callback in self.callbacks:
            callback.on_train_end()

        return self.history