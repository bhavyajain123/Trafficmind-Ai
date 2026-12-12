import pandas as pd


class DataValidation:

    def __init__(self, required_columns=None):

        self.required_columns = required_columns or []

    def validate_columns(self, data):

        missing = [
            column
            for column in self.required_columns
            if column not in data.columns
        ]

        if missing:
            raise ValueError(
                f"Missing columns: {missing}"
            )

        return True

    def validate_empty_data(self, data):

        if data is None or data.empty:
            raise ValueError("Dataset is empty")

        return True

    def validate_missing_values(self, data):

        missing = data.isnull().sum().to_dict()

        return {
            column: int(count)
            for column, count in missing.items()
            if count > 0
        }

    def validate_numeric_columns(self, data, columns):

        for column in columns:

            if column not in data.columns:
                raise ValueError(
                    f"Column not found: {column}"
                )

            if not pd.api.types.is_numeric_dtype(
                data[column]
            ):
                raise ValueError(
                    f"{column} must be numeric"
                )

        return True

    def validate(self, data):

        self.validate_empty_data(data)
        self.validate_columns(data)

        return {
            "valid": True,
            "rows": len(data),
            "columns": len(data.columns),
            "missing_values": self.validate_missing_values(data)
        }