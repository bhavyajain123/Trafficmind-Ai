
import mongoose from "mongoose";

const approachSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    demand_score: {
      type: Number,
      required: true,
    },
    green_seconds: {
      type: Number,
      required: true,
    },
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: false }
);

const adaptiveSignalHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    junction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Junction",
      default: null,
    },
    junctionName: {
      type: String,
      default: "Current Junction",
      trim: true,
    },
    mode: {
      type: String,
      default: "simulated_adaptive",
    },
    optimization_method: {
      type: String,
      required: true,
    },
    hardware_connected: {
      type: Boolean,
      default: false,
    },
    cycle_seconds: {
      type: Number,
      required: true,
    },
    yellow_seconds: {
      type: Number,
      required: true,
    },
    approaches: {
      type: [approachSchema],
      validate: {
        validator: (value) => value.length === 2,
        message: "Exactly two approaches are required",
      },
    },
  },
  { timestamps: true }
);

adaptiveSignalHistorySchema.index({ user: 1, createdAt: -1 });
adaptiveSignalHistorySchema.index({ junction: 1, createdAt: -1 });

const AdaptiveSignalHistory = mongoose.model(
  "AdaptiveSignalHistory",
  adaptiveSignalHistorySchema
);

export default AdaptiveSignalHistory;
