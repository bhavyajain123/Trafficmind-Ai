import random
import numpy as np
import torch


class SeedManager:

    def __init__(self, seed=42):

        self.seed = seed

    def set_seed(self):

        random.seed(self.seed)

        np.random.seed(self.seed)

        torch.manual_seed(self.seed)

        if torch.cuda.is_available():

            torch.cuda.manual_seed(
                self.seed
            )

            torch.cuda.manual_seed_all(
                self.seed
            )

        torch.backends.cudnn.deterministic = True

        torch.backends.cudnn.benchmark = False

        print(
            f"Random seed set to {self.seed}"
        )

    def get_seed(self):

        return self.seed