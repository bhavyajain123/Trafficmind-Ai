
import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    junction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Junction",
      required: true
    },

    trafficRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Traffic",
      unique: true,
      sparse: true
    },

    vehicleCount: {
      type: Number,
      required: true,
      min: 0
    },

averageSpeed: {
  type: Number,
  default: null,
  min: 0
},

    occupancy: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    trafficDensity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true
    },

    congestionLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true
    },


    predictedTraffic: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true
    },

   
    predictedVehicleCount: {
      type: Number,
      min: 0,
      default: null
    },

    forecastStatus: {
      type: String,
      enum: ["not_requested", "success", "failed"],
      default: "not_requested"
    },

    forecastError: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },

    forecastedAt: {
      type: Date,
      default: null
    },

    predictionTime: {
      type: Date,
      default: Date.now
    },

    modelVersion: {
      type: String,
      default: "manual-v1"
    },

    source: {
      type: String,
      enum: ["ml", "manual"],
      default: "manual"
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

predictionSchema.index({ junction: 1, predictionTime: -1 });
predictionSchema.index({ congestionLevel: 1, predictionTime: -1 });

const Prediction = mongoose.model("Prediction", predictionSchema);

export default Prediction;
