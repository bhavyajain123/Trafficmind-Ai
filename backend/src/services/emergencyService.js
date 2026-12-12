
import Emergency from "../models/Emergency.js";
import User from "../models/User.js";
import Incident from "../models/Incident.js";

import {
    emitEmergencyCreated,
    emitEmergencyAssigned,
    emitEmergencyStatusChanged,
    emitEmergencyUpdated
} from "../sockets/emergencySocket.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


export const createEmergency = async (data, userId, io) => {
    const existingEmergency = await Emergency.findOne({
        emergencyId: data.emergencyId.toUpperCase()
    });

    if (existingEmergency) {
        throw createError("Emergency ID already exists", 409);
    }

    if (data.relatedIncident) {
        const incident = await Incident.findById(data.relatedIncident);

        if (!incident) {
            throw createError("Related incident not found", 404);
        }
    }

    const emergency = await Emergency.create({
        ...data,
        emergencyId: data.emergencyId.toUpperCase(),
        reportedBy: userId
    });

    const populatedEmergency = await Emergency.findById(emergency._id)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status");

    if (io) {
        emitEmergencyCreated(io, populatedEmergency);
    }

    return populatedEmergency;
};


export const getEmergencies = async (user) => {
    const query = {};

    if (user.role === "citizen") {
        query.reportedBy = user._id;
    } else if (user.role === "trafficOfficer") {
        query.assignedOfficer = user._id;
    }

    return await Emergency.find(query)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status")
        .sort({ createdAt: -1 });
};


export const getEmergencyById = async (emergencyId, user) => {
    const emergency = await Emergency.findById(emergencyId)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status");

    if (!emergency) {
        throw createError("Emergency not found", 404);
    }

    if (
        user.role === "citizen" &&
        emergency.reportedBy._id.toString() !== user._id.toString()
    ) {
        throw createError(
            "You are not authorized to access this emergency",
            403
        );
    }

    if (
        user.role === "trafficOfficer" &&
        emergency.assignedOfficer?._id.toString() !== user._id.toString()
    ) {
        throw createError(
            "You are not authorized to access this emergency",
            403
        );
    }

    return emergency;
};


export const assignEmergency = async (emergencyId, officerId, io) => {
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
        throw createError("Emergency not found", 404);
    }

    const officer = await User.findOne({
        _id: officerId,
        role: "trafficOfficer",
        isActive: true
    });

    if (!officer) {
        throw createError("Active traffic officer not found", 404);
    }

    if (["resolved", "cancelled"].includes(emergency.status)) {
        throw createError("Cannot assign a closed emergency", 400);
    }

    emergency.assignedOfficer = officerId;

    if (emergency.status === "pending") {
        emergency.status = "acknowledged";
        emergency.acknowledgedAt = new Date();
    }

    await emergency.save();

    const populatedEmergency = await Emergency.findById(emergency._id)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status");

    if (io) {
        emitEmergencyAssigned(io, populatedEmergency);

        if (emergency.status === "acknowledged") {
            emitEmergencyStatusChanged(io, populatedEmergency);
        }
    }

    return populatedEmergency;
};

export const updateEmergencyStatus = async (
    emergencyId,
    status,
    user,
    io
) => {
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
        throw createError("Emergency not found", 404);
    }

    if (
        user.role === "trafficOfficer" &&
        emergency.assignedOfficer?.toString() !== user._id.toString()
    ) {
        throw createError("You are not assigned to this emergency", 403);
    }

    if (!["admin", "trafficOfficer"].includes(user.role)) {
        throw createError(
            "You are not authorized to update this emergency",
            403
        );
    }

    if (["resolved", "cancelled"].includes(emergency.status)) {
        throw createError("This emergency is already closed", 400);
    }

    const allowedTransitions = {
        pending: ["acknowledged", "cancelled"],
        acknowledged: ["dispatched", "cancelled"],
        dispatched: ["onScene", "cancelled"],
        onScene: ["resolved", "cancelled"]
    };

    if (!allowedTransitions[emergency.status]?.includes(status)) {
        throw createError(
            `Cannot change emergency status from ${emergency.status} to ${status}`,
            400
        );
    }

    emergency.status = status;

    if (status === "acknowledged") {
        emergency.acknowledgedAt = new Date();
    }

    if (status === "dispatched") {
        emergency.dispatchedAt = new Date();
    }

    if (status === "onScene") {
        emergency.arrivedAt = new Date();
    }

    if (status === "resolved") {
        emergency.resolvedAt = new Date();
    }

    await emergency.save();

    const populatedEmergency = await Emergency.findById(emergency._id)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status");

    if (io) {
        emitEmergencyStatusChanged(io, populatedEmergency);
    }

    return populatedEmergency;
};

export const updateEmergencyNotes = async (
    emergencyId,
    responseNotes,
    user,
    io
) => {
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
        throw createError("Emergency not found", 404);
    }

    if (
        user.role === "trafficOfficer" &&
        emergency.assignedOfficer?.toString() !== user._id.toString()
    ) {
        throw createError("You are not assigned to this emergency", 403);
    }

    if (!["admin", "trafficOfficer"].includes(user.role)) {
        throw createError(
            "You are not authorized to update response notes",
            403
        );
    }

    emergency.responseNotes = responseNotes;
    await emergency.save();

    const populatedEmergency = await Emergency.findById(emergency._id)
        .populate("reportedBy", "name email")
        .populate("assignedOfficer", "name email")
        .populate("relatedIncident", "title incidentType status");

    if (io) {
        emitEmergencyUpdated(io, populatedEmergency);
    }

    return populatedEmergency;
};
