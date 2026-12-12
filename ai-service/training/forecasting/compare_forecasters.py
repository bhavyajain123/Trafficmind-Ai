import argparse
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

from xgboost import XGBRegressor
from lightgbm import LGBMRegressor


def compare_forecasters(
    train_path,
    test_path,
    target_column="traffic_count"
):

    train_data = pd.read_csv(train_path)
    test_data = pd.read_csv(test_path)

    X_train = train_data.drop(columns=[target_column])
    y_train = train_data[target_column]

    X_test = test_data.drop(columns=[target_column])
    y_test = test_data[target_column]

    models = {
        "Random Forest": RandomForestRegressor(
            n_estimators=200,
            random_state=42
        ),

        "XGBoost": XGBRegressor(
            n_estimators=200,
            random_state=42
        ),

        "LightGBM": LGBMRegressor(
            n_estimators=200,
            random_state=42,
            verbosity=-1
        )
    }

    results = []

    for name, model in models.items():

        model.fit(X_train, y_train)

        predictions = model.predict(X_test)

        mae = mean_absolute_error(
            y_test,
            predictions
        )

        rmse = mean_squared_error(
            y_test,
            predictions
        ) ** 0.5

        results.append({
            "model": name,
            "MAE": mae,
            "RMSE": rmse
        })

    results_df = pd.DataFrame(results)

    results_df = results_df.sort_values(
        by="RMSE"
    )

    print("\nForecasting Model Comparison")
    print(results_df)

    return results_df


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--train",
        default="data/splits/train.csv"
    )

    parser.add_argument(
        "--test",
        default="data/splits/test.csv"
    )

    parser.add_argument(
        "--target",
        default="traffic_count"
    )

    args = parser.parse_args()

    compare_forecasters(
        args.train,
        args.test,
        args.target
    )