import gymnasium as gym
from gymnasium import spaces
import numpy as np
import subprocess
import shutil


class SUMOTrafficEnvironment(gym.Env):

    def __init__(
        self,
        sumo_config,
        traffic_light_id,
        incoming_lanes,
        max_steps=1000,
        use_gui=False
    ):

        super().__init__()

        self.sumo_config = sumo_config
        self.traffic_light_id = traffic_light_id
        self.incoming_lanes = incoming_lanes

        self.max_steps = max_steps
        self.use_gui = use_gui

        self.current_step = 0
        self.traci = None
        self.process = None

        self.action_space = spaces.Discrete(4)

        self.observation_space = spaces.Box(
            low=0,
            high=10000,
            shape=(len(incoming_lanes) + 1,),
            dtype=np.float32
        )

    def _start_sumo(self):

        executable = (
            "sumo-gui" if self.use_gui else "sumo"
        )

        sumo_binary = shutil.which(executable)

        if sumo_binary is None:
            raise RuntimeError(
                f"{executable} not found. Install SUMO first."
            )

        try:
            import traci
        except ImportError as error:
            raise ImportError(
                "Install SUMO Python tools and make traci available."
            ) from error

        self.traci = traci

        self.traci.start([
            sumo_binary,
            "-c",
            self.sumo_config,
            "--no-step-log",
            "true"
        ])

    def _get_observation(self):

        lane_queues = []

        for lane_id in self.incoming_lanes:

            vehicle_count = (
                self.traci.lane.getLastStepVehicleNumber(
                    lane_id
                )
            )

            lane_queues.append(vehicle_count)

        simulation_time = self.traci.simulation.getTime()

        return np.array(
            lane_queues + [simulation_time],
            dtype=np.float32
        )

    def reset(self, seed=None, options=None):

        super().reset(seed=seed)

        self.close()

        self.current_step = 0
        self._start_sumo()

        return self._get_observation(), {}

    def step(self, action):

        if not self.action_space.contains(action):
            raise ValueError("Invalid SUMO signal phase.")

        self.traci.trafficlight.setPhase(
            self.traffic_light_id,
            int(action)
        )

        self.traci.simulationStep()

        observation = self._get_observation()

        total_queue = sum(
            observation[:-1]
        )

        reward = -float(total_queue)

        self.current_step += 1

        simulation_finished = (
            self.traci.simulation.getMinExpectedNumber() == 0
        )

        terminated = simulation_finished

        truncated = (
            self.current_step >= self.max_steps
        )

        info = {
            "total_queue": float(total_queue),
            "simulation_time": float(observation[-1])
        }

        return (
            observation,
            reward,
            terminated,
            truncated,
            info
        )

    def close(self):

        if self.traci is not None:

            try:
                self.traci.close()
            except Exception:
                pass

            self.traci = None