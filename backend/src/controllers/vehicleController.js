import {
    createVehicle as createVehicleService,
    getVehicles as getVehiclesService,
    getVehicleById as getVehicleByIdService,
    updateVehicle as updateVehicleService,
    updateVehicleStatus as updateVehicleStatusService,
    deleteVehicle as deleteVehicleService
} from "../services/vehicleService.js";


export const createVehicle = async (req, res, next) => {
    try {
        const vehicle = await createVehicleService(req.body, req.user._id);

        res.status(201).json({
            success: true,
            message: "Vehicle registered successfully",
            vehicle
        });
    } catch (error) {
        next(error);
    }
};

export const getVehicles = async (req, res, next) => {
    try {
        const vehicles = await getVehiclesService(req.query);

        res.status(200).json({
            success: true,
            count: vehicles.length,
            vehicles
        });
    } catch (error) {
        next(error);
    }
};


export const getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await getVehicleByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Vehicle fetched successfully",
            vehicle
        });
    } catch (error) {
        next(error);
    }
};

export const updateVehicle = async (req, res, next) => {
    try {
        const vehicle = await updateVehicleService(req.params.id, req.body);

        res.status(200).json({
            success: true,
            message: "Vehicle updated successfully",
            vehicle
        });
    } catch (error) {
        next(error);
    }
};


export const updateVehicleStatus = async (req, res, next) => {
    try {
        const vehicle = await updateVehicleStatusService(
            req.params.id,
            req.body.isActive
        );

        res.status(200).json({
            success: true,
            message: "Vehicle status updated successfully",
            vehicle
        });
    } catch (error) {
        next(error);
    }
};


export const deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await deleteVehicleService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully",
            vehicle
        });
    } catch (error) {
        next(error);
    }
};