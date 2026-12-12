import os
import torch


class CheckpointManager:

    def __init__(self, checkpoint_dir="checkpoints"):

        self.checkpoint_dir = checkpoint_dir

        os.makedirs(
            self.checkpoint_dir,
            exist_ok=True
        )

    def save(
        self,
        model,
        optimizer=None,
        episode=0,
        score=0.0,
        filename="checkpoint.pth"
    ):

        path = os.path.join(
            self.checkpoint_dir,
            filename
        )

        checkpoint = {
            "model_state_dict": model.state_dict(),
            "episode": episode,
            "score": score
        }

        if optimizer is not None:

            checkpoint["optimizer_state_dict"] = (
                optimizer.state_dict()
            )

        torch.save(checkpoint, path)

        return path

    def load(
        self,
        path,
        model,
        optimizer=None,
        device="cpu"
    ):

        if not os.path.exists(path):
            raise FileNotFoundError(path)

        checkpoint = torch.load(
            path,
            map_location=device
        )

        model.load_state_dict(
            checkpoint["model_state_dict"]
        )

        if (
            optimizer is not None
            and "optimizer_state_dict" in checkpoint
        ):

            optimizer.load_state_dict(
                checkpoint["optimizer_state_dict"]
            )

        return {
            "episode": checkpoint.get("episode", 0),
            "score": checkpoint.get("score", 0.0)
        }