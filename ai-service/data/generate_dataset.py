import numpy as np
import pandas as pd

np.random.seed(42)

n = 1000
timestamps = pd.date_range(
    start="2026-01-01",
    periods=n,
    freq="5min"
)

hour = timestamps.hour
rush_morning = np.exp(-((hour - 9) ** 2) / 8)
rush_evening = np.exp(-((hour - 18) ** 2) / 10)

vehicle_count = (
    30
    + 90 * rush_morning
    + 110 * rush_evening
    + 15 * np.sin(2 * np.pi * hour / 24)
    + np.random.normal(0, 8, n)
)

vehicle_count = np.maximum(5, vehicle_count).round().astype(int)

average_speed = np.clip(
    65 - vehicle_count * 0.25 + np.random.normal(0, 3, n),
    5, 80
)

occupancy = np.clip(
    vehicle_count * 0.45 + np.random.normal(0, 4, n),
    5, 95
)

# Target = next 5-minute interval vehicle count
target = np.roll(vehicle_count, -1)
target[-1] = vehicle_count[-1]

df = pd.DataFrame({
    "timestamp": timestamps,
    "vehicle_count": vehicle_count,
    "average_speed": average_speed.round(2),
    "occupancy": occupancy.round(2),
    "target_vehicle_count": target
})

df.to_csv("data/traffic_data.csv", index=False)
print(f"Generated {len(df)} synthetic traffic records.")
