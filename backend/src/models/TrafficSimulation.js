
import mongoose from "mongoose";

const trafficSimulationSchema = new mongoose.Schema(
    {
        simulationId: {
            type: String,
            unique: true,
            trim: true,
            uppercase: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        junctionId: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },

        scenario: {
            type: String,
            enum: [
                "normal_traffic",
                "heavy_traffic",
                "peak_hour",
                "signal_optimization",
                "emergency_scenario"
            ],
            required: true
        },

        input: {
            vehicleCount: {
                type: Number,
                required: true,
                min: 0
            },

            trafficDensity: {
                type: String,
                enum: ["low", "medium", "high"],
                required: true
            },

            averageSpeed: {
                type: Number,
                min: 0,
                default: 30
            },

            simulationDuration: {
                type: Number,
                required: true,
                min: 1,
                max: 3600
            },

            signalTiming: {
                greenTime: {
                    type: Number,
                    required: true,
                    min: 1
                },

                yellowTime: {
                    type: Number,
                    default: 3,
                    min: 1
                },

                redTime: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        },

        status: {
            type: String,
            enum: [
                "draft",
                "queued",
                "running",
                "completed",
                "failed",
                "cancelled"
            ],
            default: "draft"
        },

        results: {
            estimatedAverageSpeed: {
                type: Number,
                default: null
            },

            estimatedWaitingTime: {
                type: Number,
                default: null
            },

            estimatedCongestionLevel: {
                type: String,
                enum: ["low", "medium", "high"],
                default: null
            },

            estimatedVehiclesProcessed: {
                type: Number,
                default: null
            },

            performanceScore: {
                type: Number,
                min: 0,
                max: 100,
                default: null
            }
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);


trafficSimulationSchema.index({ status: 1, createdAt: -1 });
trafficSimulationSchema.index({ junctionId: 1 });
trafficSimulationSchema.index({ scenario: 1 });


const TrafficSimulation = mongoose.model(
    "TrafficSimulation",
    trafficSimulationSchema
);

export default TrafficSimulation;
