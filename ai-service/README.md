# TrafficMind AI Service

FastAPI service for TrafficMind smart-traffic intelligence. This package includes computer-vision helpers, density estimation, tracking utilities, traffic forecasting feature engineering, model wrappers, and API endpoints.

## Run locally

```bash
cd ai_servicee
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\\Scripts\\activate
pip install -r app/requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

Open `http://localhost:8001/docs`.

## Available API routes

- `GET /` service information
- `GET /api/v1/health/` health check
- `GET /api/v1/health/ready` readiness check
- `POST /api/v1/detection/vehicles` upload a JPEG/PNG/WebP image for YOLO vehicle detection
- `GET /api/v1/tracking/status` tracker status
- `POST /api/v1/density/analyze` analyse a list of detections

Example density request:

```json
{
  "detections": [
    {"vehicle_type": "car", "bbox": [20, 30, 120, 90]},
    {"vehicle_type": "motorcycle", "bbox": [140, 35, 190, 95]}
  ],
  "capacity": 35,
  "lane_count": 2
}
```

## Configuration

Copy `.env.example` to `.env` and adjust values. YOLO weights are downloaded by Ultralytics on first model use if the configured weight file is not already present. For offline use, place the approved weights in the model directory and set `YOLO_MODEL` accordingly.

## Notes and limitations

- YOLO inference requires compatible Ultralytics/PyTorch installation and model weights.
- LightGBM, XGBoost, Prophet and PyTorch sequence models are optional model choices; install their dependencies before using those wrappers.
- The centroid tracker is a lightweight baseline, not a replacement for a benchmarked multi-object tracker.
- Density and queue outputs are estimates. Calibrate capacities, lane regions and pixel-to-distance conversion using local camera geometry.
- The current API does not actuate roadside traffic signals. Any field integration requires traffic-authority approval, certified controllers, interlocks, fail-safe plans and human supervision.
- Sample data and model candidates are not proof of validated real-world performance.
