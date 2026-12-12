set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

echo "Starting model evaluation..."
python training/detection/validate_yolo.py
python training/forecasting/compare_forecasters.py
python training/reinforcement_learning/evaluate_policies.py
python training/graph/evaluate_graph_models.py
python ml/scripts/run_evaluation.py

echo "all evaluations completed"