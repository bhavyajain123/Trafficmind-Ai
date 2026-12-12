
import Traffic from "../models/Traffic.js";
import Junction from "../models/Junction.js";
import { createPredictionFromTraffic } from "../jobs/predictionJob.js";

import {
    emitTrafficUpdate,
    emitCongestionUpdate,
    emitTrafficCreated,
    emitTrafficDeleted
} from "../sockets/trafficSocket.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


export const createTrafficRecord = async (data, io) => {
    const junction = await Junction.findById(data.junction);

    if (!junction) {
        throw createError("Junction not found", 404);
    }

    const traffic = await Traffic.create(data);
    try {
    await createPredictionFromTraffic(traffic);
} catch (error) {
    console.error("Prediction Job Error:", error.message);
}

if (io) {
    const populatedTraffic = await Traffic.findById(traffic._id)
        .populate("junction", "junctionId name location");

    emitTrafficCreated(io, populatedTraffic);
    emitTrafficUpdate(io, populatedTraffic);
    emitCongestionUpdate(io, populatedTraffic);
}

    return traffic;
};


export const getTrafficRecords = async (filters = {}) => {
    const query = {};

    if (filters.junction) {
        query.junction = filters.junction;
    }

    if (filters.congestionLevel) {
        query.congestionLevel = filters.congestionLevel;
    }

    if (filters.trafficDensity) {
        query.trafficDensity = filters.trafficDensity;
    }

    // Date range filtering
    if (filters.startDate || filters.endDate) {
        query.predictionTime = {};

        if (filters.startDate) {
            const startDate = new Date(filters.startDate);

            if (Number.isNaN(startDate.getTime())) {
                throw createError("Invalid start date", 400);
            }

            query.predictionTime.$gte = startDate;
        }

        if (filters.endDate) {
            const endDate = new Date(filters.endDate);

            if (Number.isNaN(endDate.getTime())) {
                throw createError("Invalid end date", 400);
            }

            endDate.setHours(23, 59, 59, 999);
            query.predictionTime.$lte = endDate;
        }
    }

    return await Traffic.find(query)
        .populate("junction", "junctionId name location")
        .sort({ predictionTime: -1 });
};


export const getTrafficRecordById = async (id) => {
    const traffic = await Traffic.findById(id)
        .populate("junction", "junctionId name location");

    if (!traffic) {
        throw createError("Traffic record not found", 404);
    }
    return traffic;
};


export const deleteTrafficRecord = async (id, io) => {
    const traffic = await Traffic.findById(id);

    if (!traffic) {
        throw createError("Traffic record not found", 404);
    }
    await traffic.deleteOne();
    if (io) {
        emitTrafficDeleted(io, traffic);
    }

    return traffic;
};
