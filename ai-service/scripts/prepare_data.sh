set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

mkdir -p data/interim
mkdir -p data/processed
mkdir -p data/splits/train
mkdir -p data/splits/validation
mkdir -p data/splits/test

echo "preparing traffic datasets.."
python -m ml.scripts.prepare_datasets

echo "dataset preparation completed"