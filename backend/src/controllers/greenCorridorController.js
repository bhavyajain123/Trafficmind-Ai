
import {emitGreenCorridorCreated,emitGreenCorridorUpdated,emitGreenCorridorDeleted} from "../sockets/greenCorridorSocket.js";

import {
    createGreenCorridorService,
    getGreenCorridorsService,
    getGreenCorridorByIdService,
    updateGreenCorridorStatusService,
    deleteGreenCorridorService
} from "../services/greenCorridorService.js";


export const createGreenCorridor = async (req, res, next) => {
    try {
        const corridor = await createGreenCorridorService({ ...req.body,requestedBy: req.user?._id });

        const io = req.app.get("io");
        emitGreenCorridorCreated(io, corridor);

        return res.status(201).json({
            success: true,
            message: "Green corridor request created successfully",
            data: corridor
        });
    } catch (error) {
        next(error);
    }
};


export const getGreenCorridors = async (req, res, next) => {
    try {
        const corridors = await getGreenCorridorsService(req.query);

        return res.status(200).json({
            success: true,
            count: corridors.length,
            data: corridors
        });
    } catch (error) {
        next(error);
    }
};


export const getGreenCorridorById = async (req, res, next) => {
    try {
        const corridor = await getGreenCorridorByIdService(req.params.id);

        return res.status(200).json({
            success: true,
            data: corridor
        });
    } catch (error) {
        next(error);
    }
};


export const updateGreenCorridorStatus = async (req, res, next) => {
    try {
        const corridor = await updateGreenCorridorStatusService(
            req.params.id,
            req.body.status
        );

        const io = req.app.get("io");
        emitGreenCorridorUpdated(io, corridor);

        return res.status(200).json({
            success: true,
            message: "Green corridor status updated successfully",
            data: corridor
        });
    } catch (error) {
        next(error);
    }
};


export const deleteGreenCorridor = async (req, res, next) => {
    try {
        const corridor = await deleteGreenCorridorService(req.params.id);

        const io = req.app.get("io");
        emitGreenCorridorDeleted(io, corridor._id);

        return res.status(200).json({
            success: true,
            message: "Green corridor deleted successfully",
            data: corridor
        });
    } catch (error) {
        next(error);
    }
};
