from pathlib import Path

import pandas as pd


class TrafficDataLoader:
    def load_data(self, file_path):
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"Dataset not found: {file_path}")
        ext = path.suffix.lower()
        if ext == ".csv":
            return pd.read_csv(path)
        if ext == ".json":
            return pd.read_json(path)
        if ext == ".parquet":
            return pd.read_parquet(path)
        raise ValueError("Supported formats: CSV, JSON, Parquet")

    @staticmethod
    def get_dataset_info(data):
        return {
            "rows": len(data),
            "columns": list(data.columns),
            "missing_values": data.isnull().sum().to_dict(),
            "data_types": data.dtypes.astype(str).to_dict(),
        }

    def save_data(self, data, output_path):
        path = Path(output_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.suffix.lower() == ".csv":
            data.to_csv(path, index=False)
        elif path.suffix.lower() == ".parquet":
            data.to_parquet(path, index=False)
        elif path.suffix.lower() == ".json":
            data.to_json(path, orient="records", date_format="iso")
        else:
            raise ValueError("Output format must be CSV, JSON or Parquet")
        return str(path)
