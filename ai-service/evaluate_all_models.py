
import random
import warnings
import numpy as np
import pandas as pd
import torch
import torch.nn as nn

from torch.utils.data import DataLoader, TensorDataset
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor
from lightgbm import LGBMRegressor

warnings.filterwarnings("ignore")

# Reproducibility
SEED = 42
random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)

DATA_PATH = "data/traffic_data.csv"
TARGET = "target_vehicle_count"
SEQUENCE_LENGTH = 24
EPOCHS = 30
BATCH_SIZE = 32


df = pd.read_csv(DATA_PATH)
df["timestamp"] = pd.to_datetime(df["timestamp"])

df["hour"] = df["timestamp"].dt.hour
df["day_of_week"] = df["timestamp"].dt.dayofweek
df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
df["month"] = df["timestamp"].dt.month

FEATURES = [
    "vehicle_count",
    "average_speed",
    "occupancy",
    "hour",
    "day_of_week",
    "is_weekend",
    "month"
]

X = df[FEATURES].astype(np.float32).values
y = df[TARGET].astype(np.float32).values

split_index = int(len(df) * 0.80)

X_train = X[:split_index]
X_test = X[split_index:]

y_train = y[:split_index]
y_test = y[split_index:]

print("\n======================================")
print(" TRAFFIC FORECASTING MODEL EVALUATION")
print("======================================")
print("Dataset records:", len(df))
print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("Features:", FEATURES)
print("Sequence length:", SEQUENCE_LENGTH)

results = []

def evaluate(name, actual, predicted):
    mae = mean_absolute_error(actual, predicted)
    rmse = np.sqrt(mean_squared_error(actual, predicted))
    r2 = r2_score(actual, predicted)

    results.append({
        "Model": name,
        "MAE": mae,
        "RMSE": rmse,
        "R2 Score": r2 * 100
    })

    print(
        f"{name:<18} | "
        f"MAE: {mae:8.3f} | "
        f"RMSE: {rmse:8.3f} | "
        f"R2: {r2 * 100:8.2f}%"
    )


print("\nTraining Random Forest...")

rf = RandomForestRegressor(
    n_estimators=200,
    max_depth=15,
    random_state=SEED,
    n_jobs=-1
)

rf.fit(X_train, y_train)
evaluate("Random Forest", y_test, rf.predict(X_test))


print("\nTraining XGBoost...")

xgb = XGBRegressor(
    n_estimators=200,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    objective="reg:squarederror",
    random_state=SEED,
    n_jobs=-1,
    verbosity=0
)

xgb.fit(X_train, y_train)
evaluate("XGBoost", y_test, xgb.predict(X_test))

print("\nTraining LightGBM...")

lgbm = LGBMRegressor(
    n_estimators=200,
    learning_rate=0.05,
    num_leaves=31,
    random_state=SEED,
    verbosity=-1,
    n_jobs=-1
)

lgbm.fit(X_train, y_train)
evaluate("LightGBM", y_test, lgbm.predict(X_test))


scaler = StandardScaler()
scaler.fit(X_train)

X_scaled = scaler.transform(X).astype(np.float32)

# Scale the target too: deep nets learn far better on ~N(0,1) targets.
y_arr = np.asarray(y, dtype=np.float32)
Y_MEAN = float(y_arr[:split_index].mean())
Y_STD = float(y_arr[:split_index].std()) or 1.0
y_scaled = (y_arr - Y_MEAN) / Y_STD

def create_sequences(features, targets, start, end, seq_length):
    sequences = []
    labels = []

    for i in range(start, end):
        sequences.append(features[i-seq_length+1:i+1])
        labels.append(targets[i])

    return (
        np.asarray(sequences, dtype=np.float32),
        np.asarray(labels, dtype=np.float32).reshape(-1, 1)
    )

train_seq_X, train_seq_y = create_sequences(
    X_scaled, y_scaled, SEQUENCE_LENGTH - 1,
    split_index, SEQUENCE_LENGTH
)

test_seq_X, test_seq_y = create_sequences(
    X_scaled, y_scaled, split_index,
    len(df), SEQUENCE_LENGTH
)

train_dataset = TensorDataset(
    torch.tensor(train_seq_X),
    torch.tensor(train_seq_y)
)

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True
)

device = torch.device("cpu")

 
class LSTMModel(nn.Module):
    def __init__(self, input_size):
        super().__init__()

        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=64,
            num_layers=2,
            batch_first=True,
            dropout=0.2
        )

        self.fc = nn.Linear(64, 1)

    def forward(self, x):
        output, _ = self.lstm(x)
        return self.fc(output[:, -1, :])


class GRUModel(nn.Module):
    def __init__(self, input_size):
        super().__init__()

        self.gru = nn.GRU(
            input_size=input_size,
            hidden_size=64,
            num_layers=2,
            batch_first=True,
            dropout=0.2
        )

        self.fc = nn.Linear(64, 1)

    def forward(self, x):
        output, _ = self.gru(x)
        return self.fc(output[:, -1, :])


class TrafficTransformer(nn.Module):
    def __init__(self, input_size):
        super().__init__()

        self.projection = nn.Linear(input_size, 64)

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=64,
            nhead=4,
            batch_first=True
        )

        self.encoder = nn.TransformerEncoder(
            encoder_layer,
            num_layers=2
        )

        self.fc = nn.Linear(64, 1)

    def forward(self, x):
        x = self.projection(x)
        encoded = self.encoder(x)
        return self.fc(encoded[:, -1, :])


def train_deep_model(name, model):
    print(f"\nTraining {name}...")

    model = model.to(device)

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=0.001
    )

    criterion = nn.MSELoss()

    for epoch in range(EPOCHS):
        model.train()
        total_loss = 0

        for batch_X, batch_y in train_loader:
            batch_X = batch_X.to(device)
            batch_y = batch_y.to(device)

            optimizer.zero_grad()

            predictions = model(batch_X)
            loss = criterion(predictions, batch_y)

            loss.backward()
            optimizer.step()

            total_loss += loss.item()

        print(
            f"{name} Epoch {epoch + 1}/{EPOCHS} "
            f"Loss: {total_loss / len(train_loader):.4f}"
        )

    model.eval()

    with torch.no_grad():
        predictions = model(
            torch.tensor(test_seq_X).to(device)
        ).cpu().numpy().flatten()

    predictions = predictions * Y_STD + Y_MEAN
    evaluate(name, test_seq_y.flatten() * Y_STD + Y_MEAN, predictions)


train_deep_model(
    "LSTM",
    LSTMModel(input_size=len(FEATURES))
)

train_deep_model(
    "GRU",
    GRUModel(input_size=len(FEATURES))
)

train_deep_model(
    "Transformer",
    TrafficTransformer(input_size=len(FEATURES))
)


results_df = pd.DataFrame(results)
results_df = results_df.sort_values(
    by="RMSE"
).reset_index(drop=True)

results_df.insert(
    0, "Rank", range(1, len(results_df) + 1)
)

print("\n\n======================================")
print(" FINAL MODEL PERFORMANCE COMPARISON")
print("======================================")

print(
    results_df.to_string(
        index=False,
        formatters={
            "MAE": "{:.3f}".format,
            "RMSE": "{:.3f}".format,
            "R2 Score": "{:.2f}%".format
        }
    )
)

print("\nBest model based on lowest RMSE:")
print(results_df.iloc[0]["Model"])

print("\nNote: R2 Score is not classification accuracy.")
print("Lower MAE/RMSE and higher R2 generally indicate better performance.")
