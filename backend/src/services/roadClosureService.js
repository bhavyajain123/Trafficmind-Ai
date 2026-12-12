
import mongoose from "mongoose";
import RoadClosure from "../models/RoadClosure.js";
import Junction from "../models/Junction.js";

const createError = (message, statusCode) =>{
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


export const createRoadClosure = async (data, userId) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw createError("Invalid user ID", 400);
    }

    const junctionIds = [...new Set(data.affectedJunctions || [])];

    if (junctionIds.length > 0) {
        const junctions = await Junction.find({
            _id: { $in: junctionIds }
        });

        if (junctions.length !== junctionIds.length) {
            throw createError("One or more junctions not found", 404);
        }
    }

    const roadClosure = await RoadClosure.create({
        ...data,
        affectedJunctions: junctionIds,
        createdBy: userId
    });

    return RoadClosure.findById(roadClosure._id)
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role");
};



export const getRoadClosures = async (filters = {}) => {
    const query = {};

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.reason) {
        query.reason = filters.reason;
    }

    if (filters.closureType) {
        query.closureType = filters.closureType;
    }

    if (filters.junction) {
        if (!mongoose.isValidObjectId(filters.junction)) {
            throw createError("Invalid junction ID", 400);
        }

        query.affectedJunctions = filters.junction;
    }

    return RoadClosure.find(query)
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });
};

export const getActiveRoadClosures = async () => {
    const now = new Date();

    return RoadClosure.find({
        status: "active",
        startTime: { $lte: now },
        expectedEndTime: { $gt: now }
    })
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role")
        .sort({ startTime: 1 });
};


export const getRoadClosureById = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid road closure ID", 400);
    }

    const roadClosure = await RoadClosure.findById(id)
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role");

    if (!roadClosure) {
        throw createError("Road closure not found", 404);
    }

    return roadClosure;
};


export const updateRoadClosure = async (id, data) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid road closure ID", 400);
    }

    const roadClosure = await RoadClosure.findById(id);

    if (!roadClosure) {
        throw createError("Road closure not found", 404);
    }

    const junctionIds =
        data.affectedJunctions !== undefined
            ? [...new Set(data.affectedJunctions)]
            : null;

    if (junctionIds && junctionIds.length > 0) {
        const junctions = await Junction.find({
            _id: { $in: junctionIds }
        });

        if (junctions.length !== junctionIds.length) {
            throw createError("One or more junctions not found", 404);
        }
    }

    Object.assign(roadClosure, data);

    if (junctionIds) {
        roadClosure.affectedJunctions = junctionIds;
    }

    await roadClosure.save();

    return RoadClosure.findById(roadClosure._id)
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role");
};


export const updateRoadClosureStatus = async (id, status) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid road closure ID", 400);
    }

    const roadClosure = await RoadClosure.findById(id);

    if (!roadClosure) {
        throw createError("Road closure not found", 404);
    }

    if (
        roadClosure.status === "completed" ||
        roadClosure.status === "cancelled"
    ) {
        throw createError(
            "Completed or cancelled closure cannot be changed",
            400
        );
    }

    roadClosure.status = status;

    if (status === "completed") {
        roadClosure.actualEndTime = new Date();
    }

    await roadClosure.save();

    return RoadClosure.findById(roadClosure._id)
        .populate("affectedJunctions", "junctionId name location")
        .populate("createdBy", "name email role");
};


export const deleteRoadClosure = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid road closure ID", 400);
    }

    const roadClosure = await RoadClosure.findByIdAndDelete(id);

    if (!roadClosure) {
        throw createError("Road closure not found", 404);
    }

    return roadClosure;
};
