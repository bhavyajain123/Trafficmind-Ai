class EarlyStopping:

    def __init__(
        self,
        patience=5,
        min_delta=0.001
    ):

        self.patience = patience
        self.min_delta = min_delta

        self.best_loss = float("inf")
        self.counter = 0

        self.stop_training = False

    def on_train_begin(self):

        self.best_loss = float("inf")
        self.counter = 0
        self.stop_training = False

    def on_epoch_end(self, epoch, logs):

        current_loss = logs["val_loss"]

        if current_loss is None:
            return

        if current_loss < self.best_loss - self.min_delta:

            self.best_loss = current_loss
            self.counter = 0

        else:

            self.counter += 1

            print(
                f"Early stopping counter: "
                f"{self.counter}/{self.patience}"
            )

        if self.counter >= self.patience:

            self.stop_training = True

            print("Early stopping triggered")