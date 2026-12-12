
import mongoose from "mongoose";
import Prediction from "../models/Prediction.js";

export const createPredictionFromTraffic = async (traffic) => {
    try {
       
        if (!traffic?._id || !traffic?.junction) {
            throw new Error("Valid traffic record and junction are required");
        }

        if (!mongoose.Types.ObjectId.isValid(traffic._id)) {
            throw new Error("Invalid traffic record ID");
        }

        if (!mongoose.Types.ObjectId.isValid(traffic.junction)) {
            throw new Error("Invalid junction ID");
        }

      
        const requiredFields = ["vehicleCount","averageSpeed","trafficDensity","congestionLevel","predictedTraffic"];
        for (const field of requiredFields) {
            if (traffic[field] === undefined || traffic[field] === null) {
                throw new Error(`Missing traffic field: ${field}`);
            }
        }

      
        const predictionData = {
            trafficRecord: traffic._id,
            junction: traffic.junction,
            vehicleCount: traffic.vehicleCount,
            averageSpeed: traffic.averageSpeed,
            trafficDensity: traffic.trafficDensity,
            congestionLevel: traffic.congestionLevel,
            predictedTraffic: traffic.predictedTraffic,
            predictionTime: traffic.predictionTime || new Date(),
            modelVersion: "traffic-sync-v1",
            source: "manual",
            remarks: "Automatically generated from traffic record"
        };

        const prediction = await Prediction.findOneAndUpdate(
            { trafficRecord: traffic._id },
            { $setOnInsert: predictionData },
            {
                returnDocument: "after",
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        ).populate("junction", "junctionId name location");

        console.log(
            `[Prediction Job] Prediction available for traffic: ${traffic._id}`
        );

        return prediction;

    } catch (error) {
      
        if (error.code === 11000) {
            const existingPrediction = await Prediction.findOne({
                trafficRecord: traffic._id
            }).populate("junction", "junctionId name location");

            if (existingPrediction) {
                console.log(
                    `[Prediction Job] Duplicate prevented for traffic: ${traffic._id}`
                );

                return existingPrediction;
            }
        }

        console.error("[Prediction Job] Failed:", error.message);
        throw error;
    }
};
