import argparse
from pathlib import Path

import torch


def export_torchscript(
    model_path: str,
    output_path: str,
    input_shape: tuple,
    method: str = "trace"
):
    model_file = Path(model_path)
    output_file = Path(output_path)

    if not model_file.exists():
        raise FileNotFoundError(model_file)

    model = torch.load(
        model_file,
        map_location="cpu",
        weights_only=False
    )

    if not isinstance(model, torch.nn.Module):
        raise TypeError(
            "Expected a complete PyTorch model."
        )

    model.eval()

    output_file.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    if method == "trace":
        example_input = torch.randn(*input_shape)

        scripted_model = torch.jit.trace(
            model,
            example_input
        )

    elif method == "script":
        scripted_model = torch.jit.script(model)

    else:
        raise ValueError(
            "Method must be 'trace' or 'script'."
        )

    scripted_model.save(str(output_file))

    print(
        f"TorchScript model exported: {output_file}"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        default="ml/artifacts/model.pt"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/model_scripted.pt"
    )

    parser.add_argument(
        "--input-shape",
        nargs="+",
        type=int,
        default=[1, 10]
    )

    parser.add_argument(
        "--method",
        choices=["trace", "script"],
        default="trace"
    )

    args = parser.parse_args()

    export_torchscript(
        args.model,
        args.output,
        tuple(args.input_shape),
        args.method
    )