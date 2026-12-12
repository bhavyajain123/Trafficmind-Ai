import os
import shutil


class SUMOConnection:

    def __init__(self, config_file, use_gui=False):
        self.config_file = config_file
        self.use_gui = use_gui
        self.traci = None
        self.connected = False

    def start(self):

        if not os.path.exists(self.config_file):
            raise FileNotFoundError(
                f"SUMO config not found: {self.config_file}"
            )

        command = "sumo-gui" if self.use_gui else "sumo"

        if shutil.which(command) is None:
            raise RuntimeError(
                f"{command} is not installed or not in PATH"
            )

        try:
            import traci

            self.traci = traci

            self.traci.start([
                command,
                "-c",
                self.config_file
            ])

            self.connected = True

        except Exception as error:
            self.traci = None
            self.connected = False
            raise RuntimeError(
                f"Could not start SUMO: {error}"
            )

    def simulation_step(self):

        if not self.connected:
            raise RuntimeError("SUMO is not connected")

        self.traci.simulationStep()

    def close(self):

        if self.connected and self.traci is not None:
            self.traci.close()

        self.connected = False
        self.traci = None

    def is_connected(self):
        return self.connected