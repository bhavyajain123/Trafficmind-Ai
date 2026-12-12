import argparse
import json
import os
import urllib.request


def download_datasets(manifest_path, output_dir):

    with open(manifest_path, "r") as file:
        datasets = json.load(file)

    os.makedirs(output_dir, exist_ok=True)

    for dataset in datasets:

        name = dataset["name"]
        url = dataset["url"]

        output_path = os.path.join(
            output_dir,
            dataset.get("filename", name)
        )

        print(f"Downloading: {name}")

        urllib.request.urlretrieve(
            url,
            output_path
        )

        print(f"Saved: {output_path}")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--manifest",
        default="ml/configs/datasets.json"
    )

    parser.add_argument(
        "--output",
        default="data/raw"
    )

    args = parser.parse_args()

    download_datasets(
        args.manifest,
        args.output
    )