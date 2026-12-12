
import Signal from "../models/Signal.js";
import Junction from "../models/Junction.js";

import {
    emitSignalCreated,
    emitSignalUpdate,
    emitSignalPhaseChange,
    emitSignalTimingUpdate,
    emitSignalDeleted
} from "../sockets/signalSocket.js";
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const broadcastSignalUpdate = (io, signal) => {
    if (io) {emitSignalUpdate(io, signal);}
};

export const createSignal = async (data, io) => {
    const existingSignal = await Signal.findOne({
        signalId: data.signalId.toUpperCase()
    });

    if (existingSignal) {
        throw createError("Signal ID already exists", 409);
    }

    const junction = await Junction.findById(data.junction);

    if (!junction) {
        throw createError("Junction not found", 404);
    }

    const signal = await Signal.create({
        ...data,
        signalId: data.signalId.toUpperCase()
    });

    if (io) {
        const populatedSignal = await Signal.findById(signal._id)
            .populate("junction", "junctionId name location");

        emitSignalCreated(io, populatedSignal);
    }

    return signal;
};

export const getSignals = async (filters = {}) => {
    const query = {};

    if (filters.status) query.status = filters.status;
    if (filters.signalType) query.signalType = filters.signalType;
    if (filters.junction) query.junction = filters.junction;

    if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    }

    return await Signal.find(query)
        .populate("junction", "junctionId name location")
        .sort({ createdAt: -1 });
};

export const getSignalById = async (id) => {
    const signal = await Signal.findById(id)
        .populate("junction", "junctionId name location");

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    return signal;
};

export const updateSignal = async (id, data, io) => {
    const signal = await Signal.findById(id);

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    const previousPhase = signal.currentPhase;
    const previousTiming = signal.timing.toObject();

    if (data.signalId) {
        data.signalId = data.signalId.toUpperCase();

        const duplicate = await Signal.findOne({
            signalId: data.signalId,
            _id: { $ne: id }
        });

        if (duplicate) {
            throw createError("Signal ID already exists", 409);
        }
    }

    if (data.junction) {
        const junction = await Junction.findById(data.junction);

        if (!junction) {
            throw createError("Junction not found", 404);
        }
    }

    Object.assign(signal, data);

    await signal.save();

    broadcastSignalUpdate(io, signal);

    if (data.currentPhase && data.currentPhase !== previousPhase && io) {
        emitSignalPhaseChange(io, signal);
    }

    if (data.timing && io) {
        const timingChanged = Object.keys(data.timing).some(
            (key) => data.timing[key] !== previousTiming[key]
        );

        if (timingChanged) {
            emitSignalTimingUpdate(io, signal);
        }
    }

    return signal;
};

export const updateSignalStatus = async (id, status, io) => {
    const signal = await Signal.findById(id);

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    signal.status = status;

    await signal.save();

    broadcastSignalUpdate(io, signal);

    return signal;
};

export const updateSignalTiming = async (id, timing, io) => {
    const signal = await Signal.findById(id);

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    signal.timing = {
        ...signal.timing.toObject(),
        ...timing
    };

    await signal.save();

    if (io) {
        emitSignalTimingUpdate(io, signal);
        emitSignalUpdate(io, signal);
    }

    return signal;
};

export const updateSignalActiveStatus = async (id, isActive, io) => {
    const signal = await Signal.findById(id);

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    signal.isActive = isActive;

    await signal.save();

    broadcastSignalUpdate(io, signal);

    return signal;
};

export const deleteSignal = async (id, io) => {
    const signal = await Signal.findById(id);

    if (!signal) {
        throw createError("Signal not found", 404);
    }

    await signal.deleteOne();

    if (io) {
        emitSignalDeleted(io, signal);
    }

    return signal;
};
