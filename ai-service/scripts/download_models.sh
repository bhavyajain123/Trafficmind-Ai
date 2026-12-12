set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODEL_DIR="$PROJECT_DIR/models"
mkdir -p "$MODEL_DIR"

download_model(){
    local url="$1"
    local filename:"$2"

    if[-z "$url"]; then
    echo "missing URL for $filename"
    return 1

      fi

    echo "Downloading $filename..."
    curl -fL --retry 3 "$url" -o "$MODEL_DIR/$filename"
}

if [ -n "${YOLO_MODEL_URL:-}" ]; then
    download_model "$YOLO_MODEL_URL" "vehicle_detector.pt"
fi

if [ -n "${FORECAST_MODEL_URL:-}" ]; then
    download_model "$FORECAST_MODEL_URL" "traffic_forecaster.pkl"
fi

echo "Model download process completed."