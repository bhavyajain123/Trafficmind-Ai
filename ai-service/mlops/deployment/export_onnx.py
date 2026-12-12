import argparse
from pathlib import Path

import torch


def export_to_onnx(
    model_path: str,
    output_path: str,
    input_shape: tuple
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

    dummy_input = torch.randn(*input_shape)

    output_file.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    torch.onnx.export(
        model,
        dummy_input,
        str(output_file),
        input_names=["input"],
        output_names=["output"],
        dynamic_axes={
            "input": {0: "batch_size"},
            "output": {0: "batch_size"}
        },
        opset_version=17,
        dynamo=False
    )

    print(f"ONNX model exported: {output_file}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        default="ml/artifacts/model.pt"
    )

    parser.add_argument(
        "--output",
        default="ml/artifacts/model.onnx"
    )

    parser.add_argument(
        "--input-shape",
        nargs="+",
        type=int,
        default=[1, 10]
    )

    args = parser.parse_args()

    export_to_onnx(
        args.model,
        args.output,
        tuple(args.input_shape)
    )