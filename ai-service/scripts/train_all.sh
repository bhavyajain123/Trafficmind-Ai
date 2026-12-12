set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

echo "Starting model training.."

python training/detection/train_yolo.py
python training/forecasting/train_random_forest.py
python training/forecasting/train_xgboost.py
python training/forecasting/train_lstm.py
python training/forecasting/train_gru.py
python training/reinforcement_learning/train_ppo.py
python training/graph/train_gnn.py

echo "All training jobs completed"