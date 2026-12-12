import os
import torch


class CheckpointManager:

    def __init__(
        self,
        save_dir="ml/artifacts/checkpoints"
    ):

        self.save_dir = save_dir

        os.makedirs(
            self.save_dir,
            exist_ok=True
        )

        self.best_loss = float("inf")

    def save(
        self,
        model,
        optimizer,
        epoch,
        loss,
        filename="checkpoint.pth"
    ):

        path = os.path.join(
            self.save_dir,
            filename
        )

        checkpoint = {
            "epoch": epoch,
            "model_state_dict": model.state_dict(),
            "optimizer_state_dict": optimizer.state_dict(),
            "loss": loss
        }

        torch.save(
            checkpoint,
            path
        )

        print("Checkpoint saved:", path)

        return path

    def load(
        self,
        path,
        model,
        optimizer=None,
        device="cpu"
    ):

        checkpoint = torch.load(
            path,
            map_location=device,
            weights_only=False
        )

        model.load_state_dict(
            checkpoint["model_state_dict"]
        )

        if optimizer is not None:

            optimizer.load_state_dict(
                checkpoint["optimizer_state_dict"]
            )

        print(
            "Checkpoint loaded from:",
            path
        )

        return checkpoint["epoch"], checkpoint["loss"]

    def on_train_begin(self):

        self.best_loss = float("inf")

    def on_epoch_end(self, epoch, logs):

        current_loss = logs["val_loss"]

        if current_loss is None:
            current_loss = logs["train_loss"]

        if current_loss < self.best_loss:

            self.best_loss = current_loss

            print(
                "New best loss:",
                round(current_loss, 4)
            )