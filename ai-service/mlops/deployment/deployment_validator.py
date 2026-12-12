import argparse
from pathlib import Path

import torch


SUPPORTED_FORMATS = {
    ".pt",
    ".pth",
    ".onnx"
}


def validate_model(model_path: str):

    path = Path(model_path)

    errors = []
    warnings = []

    if not path.exists():
        errors.append("Model file does not exist.")

    elif not path.is_file():
        errors.append("Model path is not a file.")

    else:

        if path.suffix.lower() not in SUPPORTED_FORMATS:
            errors.append(
                f"Unsupported model format: {path.suffix}"
            )

        if path.stat().st_size == 0:
            errors.append("Model file is empty.")

        if path.stat().st_size > 1024 * 1024 * 1024:
            warnings.append(
                "Model file is larger than 1 GB."
            )

        if path.suffix.lower() in {".pt", ".pth"}:
            try:
                loaded_model = torch.load(
                    path,
                    map_location="cpu",
                    weights_only=False
                )

                if not isinstance(
                    loaded_model,
                    (torch.nn.Module, dict)
                ):
                    errors.append(
                        "Unexpected PyTorch artifact type."
                    )

            except Exception as error:
                errors.append(
                    f"PyTorch loading failed: {error}"
                )

        elif path.suffix.lower() == ".onnx":
            try:
                import onnx

                onnx_model = onnx.load(str(path))
                onnx.checker.check_model(onnx_model)

            except ImportError:
                warnings.append(
                    "Install onnx to validate ONNX structure."
                )

            except Exception as error:
                errors.append(
                    f"ONNX validation failed: {error}"
                )

    result = {
        "model_path": str(path),
        "valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings
    }

    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--model",
        required=True
    )

    args = parser.parse_args()

    report = validate_model(args.model)

    print("\nDeployment Validation Report")
    print("----------------------------")
    print(f"Model: {report['model_path']}")
    print(f"Valid: {report['valid']}")

    for error in report["errors"]:
        print(f"ERROR: {error}")

    for warning in report["warnings"]:
        print(f"WARNING: {warning}")

    if not report["valid"]:
        raise SystemExit(1)