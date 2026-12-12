import Vehicle from "../models/Vehicle.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


export const createVehicle = async (data, userId) => {
    const registrationNumber = data.registrationNumber.toUpperCase();

    const existingVehicle = await Vehicle.findOne({
        registrationNumber
    });

    if (existingVehicle) {
        throw createError("Vehicle already registered", 409);
    }

    return await Vehicle.create({
        ...data,
        registrationNumber,
        registeredBy: userId
    });
};


export const getVehicles = async (filters = {}) => {
    const query = {};

    if (filters.vehicleType) {
        query.vehicleType = filters.vehicleType;
    }

    if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    }

    if (filters.registrationNumber) {
        query.registrationNumber = {
            $regex: filters.registrationNumber,
            $options: "i"
        };
    }

    return await Vehicle.find(query)
        .select("-__v")
        .populate("registeredBy", "name email role")
        .sort({ createdAt: -1 });
};


export const getVehicleById = async (id) => {
    const vehicle = await Vehicle.findById(id)
        .select("-__v")
        .populate("registeredBy", "name email role");

    if (!vehicle) {
        throw createError("Vehicle not found", 404);
    }

    return vehicle;
};

export const updateVehicle = async (id, data) => {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
        throw createError("Vehicle not found", 404);
    }

    if (data.registrationNumber) {
        data.registrationNumber = data.registrationNumber.toUpperCase();

        const duplicate = await Vehicle.findOne({
            registrationNumber: data.registrationNumber,
            _id: { $ne: id }
        });

        if (duplicate) {
            throw createError("Registration number already exists", 409);
        }
    }

    Object.assign(vehicle, data);
    await vehicle.save();

    return vehicle;
};


export const updateVehicleStatus = async (id, isActive) => {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
        throw createError("Vehicle not found", 404);
    }

    vehicle.isActive = isActive;
    await vehicle.save();

    return vehicle;
};


export const deleteVehicle = async (id) => {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
        throw createError("Vehicle not found", 404);
    }

    await vehicle.deleteOne();

    return vehicle;
};