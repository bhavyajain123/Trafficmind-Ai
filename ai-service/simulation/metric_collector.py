class MetricCollector:

    def __init__(self, traci):
        self.traci = traci
        self.history = []

    def collect(self):

        vehicle_ids = self.traci.vehicle.getIDList()

        vehicle_count = len(vehicle_ids)

        if vehicle_count > 0:

            waiting_times = [
                self.traci.vehicle.getWaitingTime(v)
                for v in vehicle_ids
            ]

            speeds = [
                self.traci.vehicle.getSpeed(v)
                for v in vehicle_ids
            ]

            average_waiting = (
                sum(waiting_times) / vehicle_count
            )

            average_speed = (
                sum(speeds) / vehicle_count
            )

        else:
            average_waiting = 0
            average_speed = 0

        halting = self.traci.edge.getIDList()

        total_queue = sum(
            self.traci.edge.getLastStepHaltingNumber(edge)
            for edge in halting
        )

        metrics = {
            "vehicle_count": vehicle_count,
            "average_waiting_time": average_waiting,
            "average_speed": average_speed,
            "total_queue": total_queue
        }

        self.history.append(metrics)

        return metrics

    def get_history(self):

        return self.history

    def get_summary(self):

        if not self.history:
            return {}

        keys = self.history[0].keys()

        return {
            key: sum(
                item[key] for item in self.history
            ) / len(self.history)
            for key in keys
        }

    def reset(self):

        self.history.clear()