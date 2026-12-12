from pathlib import Path
from typing import Any

import torch
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


MODEL_PATH = Path("ml/artifacts/model.pt")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

app = FastAPI(
    title="AI Model Server",
    version="1.0.0"
)

model = None


def load_model():
    global model

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model file not found: {MODEL_PATH}"
        )

    model = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )

    if not isinstance(model, torch.nn.Module):
        raise TypeError(
            "model.pt must contain a complete PyTorch model."
        )

    model.to(DEVICE)
    model.eval()


@app.on_event("startup")
def startup_event():
    load_model()


class PredictionRequest(BaseModel):
    features: list[float]


class PredictionResponse(BaseModel):
    prediction: Any


@app.get("/health")
def health_check():
    return {
        "status": "healthy" if model is not None else "not_ready",
        "device": str(DEVICE)
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded."
        )

    try:
        input_tensor = torch.tensor(
            [request.features],
            dtype=torch.float32,
            device=DEVICE
        )

        with torch.inference_mode():
            output = model(input_tensor)

        if isinstance(output, torch.Tensor):
            result = output.detach().cpu().tolist()
        else:
            raise TypeError(
                "Model output must be a PyTorch tensor."
            )

        return {"prediction": result}

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )