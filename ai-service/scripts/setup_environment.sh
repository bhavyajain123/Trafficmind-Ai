set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

PYTHON="${PYTHON:-python3}"
echo "creating virtual environment..."

if[!-d ".venv"]; then
   "$PYTHON" -m venv .venv
fi

source .venv/bin/activate
python -m pip install --upgrade pip setuptools wheel
pip install -r requirements.txt

if [ -f requirements-dev.txt ]; then
    pip install -r requirements-dev.txt
fi
echo "Environment setup completed."
echo "Activate using: source .venv/bin/activate"