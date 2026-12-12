class Callback:

    def on_train_begin(self):
        pass

    def on_epoch_end(self, epoch, logs):
        pass

    def on_train_end(self):
        pass


class TrainingLogger(Callback):

    def on_train_begin(self):

        print("Training started")

    def on_epoch_end(self, epoch, logs):

        print(
            f"Callback: Epoch {epoch} completed"
        )

    def on_train_end(self):

        print("Training finished")


class LossHistory(Callback):

    def __init__(self):

        self.train_losses = []
        self.val_losses = []

    def on_epoch_end(self, epoch, logs):

        self.train_losses.append(
            logs["train_loss"]
        )

        self.val_losses.append(
            logs["val_loss"]
        )