
import {
    createJunction as createJunctionService,
    getJunctions as getJunctionsService,
    getJunctionById as getJunctionByIdService,
    updateJunction as updateJunctionService,
    updateJunctionStatus as updateJunctionStatusService,
    updateSignalStatus as updateSignalStatusService,
    updateJunctionActiveStatus as updateJunctionActiveStatusService,
    deleteJunction as deleteJunctionService
} from "../services/junctionService.js";

const emitJunctionEvent = (req, event, data) => {
    const io = req.app.get("io");

    if (io) {
        io.emit(event, data);
    }
};

export const createJunction = async (req, res, next) => {
    try {
        const junction = await createJunctionService(req.body);

        emitJunctionEvent(req, "junction:created", junction);

        res.status(201).json({
            success: true,
            message: "Junction created successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const getJunctions = async (req, res, next) => {
    try {
        const junctions = await getJunctionsService(req.query);

        res.status(200).json({
            success: true,
            count: junctions.length,
            junctions
        });
    } catch (error) {
        next(error);
    }
};

export const getJunctionById = async (req, res, next) => {
    try {
        const junction = await getJunctionByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Junction fetched successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const updateJunction = async (req, res, next) => {
    try {
        const junction = await updateJunctionService(
            req.params.id,
            req.body
        );

        emitJunctionEvent(req, "junction:updated", junction);

        res.status(200).json({
            success: true,
            message: "Junction updated successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const updateJunctionStatus = async (req, res, next) => {
    try {
        const junction = await updateJunctionStatusService(
            req.params.id,
            req.body.status
        );

        emitJunctionEvent(req, "junction:statusChanged", junction);

        res.status(200).json({
            success: true,
            message: "Junction status updated successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const updateSignalStatus = async (req, res, next) => {
    try {
        const junction = await updateSignalStatusService(
            req.params.id,
            req.body.signalStatus
        );

        emitJunctionEvent(req, "junction:signalStatusChanged", junction);

        res.status(200).json({
            success: true,
            message: "Signal status updated successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const updateJunctionActiveStatus = async (req, res, next) => {
    try {
        const junction = await updateJunctionActiveStatusService(
            req.params.id,
            req.body.isActive
        );

        emitJunctionEvent(req, "junction:activeChanged", junction);

        res.status(200).json({
            success: true,
            message: "Junction active status updated successfully",
            junction
        });
    } catch (error) {
        next(error);
    }
};

export const deleteJunction = async (req, res, next) => {
    try {
        const junction = await deleteJunctionService(req.params.id);

        emitJunctionEvent(req, "junction:deleted", {
            _id: junction._id
        });

        res.status(200).json({
            success: true,
            message: "Junction deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
