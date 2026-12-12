import argparse
import json
import os
from datetime import datetime


def load_metrics(file_path):

    with open(file_path, "r") as file:
        return json.load(file)


def generate_report(input_files, output_path):

    report = {
        "project": "TrafficMind",
        "report_generated": datetime.now().isoformat(),
        "evaluations": {}
    }

    for file_path in input_files:

        if not os.path.isfile(file_path):
            print("File not found:", file_path)
            continue

        try:
            metrics = load_metrics(file_path)

            report["evaluations"][
                os.path.splitext(
                    os.path.basename(file_path)
                )[0]
            ] = metrics

        except (json.JSONDecodeError, OSError) as error:

            print(
                f"Could not read {file_path}: {error}"
            )

    if not report["evaluations"]:
        raise ValueError(
            "No valid evaluation reports found"
        )

    os.makedirs(
        os.path.dirname(output_path) or ".",
        exist_ok=True
    )

    with open(output_path, "w") as file:

        json.dump(
            report,
            file,
            indent=4
        )

    print("Evaluation report generated")
    print("Total evaluation files:", len(report["evaluations"]))
    print("Report saved:", output_path)

    return report


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--inputs",
        nargs="+",
        required=True,
        help="Paths to evaluation JSON files"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/reports/evaluation_report.json"
    )

    args = parser.parse_args()

    generate_report(
        args.inputs,
        args.output
    )