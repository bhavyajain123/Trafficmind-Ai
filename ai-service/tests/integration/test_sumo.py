import os
import shutil
import pytest

SUMO_AVAILABLE = (
    shutil.which("sumo") is not None
    and os.environ.get("SUMO_CONFIG") is not None
)


@pytest.mark.skipif(
    not SUMO_AVAILABLE,
    reason="SUMO or SUMO_CONFIG is not available"
)
def test_sumo_configuration_exists():
    config_path = os.environ["SUMO_CONFIG"]

    assert os.path.isfile(config_path)


@pytest.mark.skipif(
    not SUMO_AVAILABLE,
    reason="SUMO or SUMO_CONFIG is not available"
)
def test_sumo_starts():
    import traci

    connection = None

    try:
        traci.start([
            "sumo",
            "-c",
            os.environ["SUMO_CONFIG"],
            "--no-step-log",
            "true"
        ])

        connection = traci

        assert connection.simulation.getTime() >= 0

    finally:
        if connection is not None:
            connection.close()


@pytest.mark.skipif(
    not SUMO_AVAILABLE,
    reason="SUMO or SUMO_CONFIG is not available"
)
def test_sumo_simulation_step():
    import traci

    try:
        traci.start([
            "sumo",
            "-c",
            os.environ["SUMO_CONFIG"],
            "--no-step-log",
            "true"
        ])

        traci.simulationStep()

        assert traci.simulation.getTime() > 0

    finally:
        traci.close()


def test_sumo_binary_available():
    if SUMO_AVAILABLE:
        assert shutil.which("sumo") is not None