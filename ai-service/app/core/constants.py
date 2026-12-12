from enum import Enum


class VehicleType(str, Enum):
    CAR = "car"
    MOTORCYCLE = "motorcycle"
    BUS = "bus"
    TRUCK = "truck"
    BICYCLE = "bicycle"
    AUTO = "auto"
    EMERGENCY = "emergency"

    class TrafficLevel(str, Enum):
        LOW = "low"

    MODERATE = "moderate"
    HIGH = "high"
    SEVERE = "severe"

    class SignalPhase(str, Enum):
        RED = "red"

    YELLOW = "yellow"
    GREEN = "green"

    class IncidentType(str, Enum):
        ACCIDENT = "accident"

    CONGESTION = "congestion"
    ROAD_BLOCK = "road_block"
    VEHICLE_BREAKDOWN = "vehicle_breakdown"
    EMERGENCY = "emergency"
