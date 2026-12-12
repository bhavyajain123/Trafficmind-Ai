
import mongoose from "mongoose";
import Prediction from "../models/Prediction.js";
import Junction from "../models/Junction.js";


const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


export const createPrediction = async (data) => {
    const junctionExists = await Junction.findById(data.junction);

    if (!junctionExists) {
        throw new Error("Junction not found");
    }

    const prediction = await Prediction.create(data);

    return await Prediction.findById(prediction._id)
        .populate("junction", "name location");
};

export const getPredictions = async (filters = {}) => {
    const query = {};

    if (filters.junction) {
        if (!mongoose.Types.ObjectId.isValid(filters.junction)) {
            throw new Error("Invalid junction ID");
        }
        query.junction = filters.junction;
    }

    if (filters.congestionLevel) {
        query.congestionLevel = filters.congestionLevel;
    }

    if (filters.predictedTraffic) {
        query.predictedTraffic = filters.predictedTraffic;
    }

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const [predictions, total] = await Promise.all([
        Prediction.find(query)
            .populate("junction", "name location")
            .sort({ predictionTime: -1 })
            .skip(skip)
            .limit(limit),

        Prediction.countDocuments(query)
    ]);

    return {
        predictions,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getPredictionById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw createError("Invalid prediction ID", 400);
    }

    const prediction = await Prediction.findById(id)
        .populate("junction", "name location");

    if (!prediction) {
        throw createError("Prediction not found", 404);
    }

    return prediction;
};

export const getJunctionPredictions = async (junctionId, filters = {}) => {
    if (!mongoose.Types.ObjectId.isValid(junctionId)) {
        throw new Error("Invalid junction ID");
    }

    const junctionExists = await Junction.findById(junctionId);

    if (!junctionExists) {
        throw new Error("Junction not found");
    }

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query = { junction: junctionId };

    const [predictions, total] = await Promise.all([
        Prediction.find(query)
            .populate("junction", "name location")
            .sort({ predictionTime: -1 })
            .skip(skip)
            .limit(limit),

        Prediction.countDocuments(query)
    ]);

    return {
        predictions,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const updatePrediction = async (id, data) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid prediction ID");
    }

    if (data.junction) {
        const junctionExists = await Junction.findById(data.junction);

        if (!junctionExists) {
            throw new Error("Junction not found");
        }
    }

    const prediction = await Prediction.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true, runValidators: true }
    ).populate("junction", "name location");

    if (!prediction) {
        throw new Error("Prediction not found");
    }

    return prediction;
};

export const deletePrediction = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid prediction ID");
    }

    const prediction = await Prediction.findByIdAndDelete(id);

    if (!prediction) {
        throw new Error("Prediction not found");
    }

    return prediction;
};
