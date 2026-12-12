import argparse
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

from xgboost import XGBRegressor


def benchmark_models(
    train_path,
    test_path,
    target_column
):

    train_data = pd.read_csv(train_path)
    test_data = pd.read_csv(test_path)

    X_train = train_data.drop(
        columns=[target_column]
    )

    y_train = train_data[target_column]

    X_test = test_data.drop(
        columns=[target_column]
    )

    y_test = test_data[target_column]

    models = {
        "Random Forest": RandomForestRegressor(
            n_estimators=200,
            random_state=42
        ),

        "XGBoost": XGBRegressor(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.05,
            random_state=42
        )
    }

    results = []

    for name, model in models.items():

        model.fit(X_train, y_train)

        predictions = model.predict(X_test)

        results.append({
            "model": name,

            "mae": mean_absolute_error(
                y_test,
                predictions
            ),

            "rmse": mean_squared_error(
                y_test,
                predictions
            ) ** 0.5,

            "r2": r2_score(
                y_test,
                predictions
            )
        })

    results_df = pd.DataFrame(results)

    results_df = results_df.sort_values(
        by="rmse"
    )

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

    benchmark_models(
        args.train,
        args.test,
        args.target
    )