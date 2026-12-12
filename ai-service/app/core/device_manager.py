import platform
import sys


class DeviceManager:
    def __init__(self):
        self.device = self._detect_device()

    def _detect_device(self):
        try:
            import torch

            if torch.cuda.is_available():
                return "cuda"
            if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
                return "mps"
        except Exception:
            pass
        return "cpu"

    def get_device(self):
        return self.device

    def get_system_info(self):
        return {
            "device": self.device,
            "platform": platform.system(),
            "architecture": platform.machine(),
            "python_version": sys.version.split()[0],
        }
