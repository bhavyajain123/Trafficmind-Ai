import json
import os
from datetime import datetime


class DecisionLogger:

    def __init__(self, log_file="logs/decisions.jsonl"):

        self.log_file = log_file

        os.makedirs(
            os.path.dirname(log_file) or ".",
            exist_ok=True
        )

    def log_decision(self, state, action):

        record = {
            "timestamp": datetime.now().isoformat(),
            "state": state,
            "action": action
        }

        with open(self.log_file, "a") as file:

            file.write(
                json.dumps(record) + "\n"
            )

        return record

    def read_logs(self):

        if not os.path.exists(self.log_file):
            return []

        records = []

        with open(self.log_file, "r") as file:

            for line in file:
                if line.strip():
                    records.append(json.loads(line))

        return records