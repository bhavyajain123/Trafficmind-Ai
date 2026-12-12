
import {
    createRoadClosure as createRoadClosureService,
    getRoadClosures as getRoadClosuresService,
    getActiveRoadClosures as getActiveRoadClosuresService,
    getRoadClosureById as getRoadClosureByIdService,
    updateRoadClosure as updateRoadClosureService,
    updateRoadClosureStatus as updateRoadClosureStatusService,
    deleteRoadClosure as deleteRoadClosureService
} from "../services/roadClosureService.js";

import {emitRoadClosureCreated,emitRoadClosureUpdated,emitRoadClosureDeleted} from "../sockets/roadClosureSocket.js";

export const createRoadClosure = async (req, res, next) => {
    try {const io = req.app.get("io");

        const roadClosure = await createRoadClosureService(req.body,req.user._id );

        if (io) emitRoadClosureCreated(io, roadClosure);

        res.status(201).json({
            success: true,
            message: "Road closure created successfully",
            roadClosure
        });
    } catch (error) {
        next(error);
    }
};

export const getRoadClosures = async (req, res, next) => {
    try {
        const roadClosures = await getRoadClosuresService(
            req.validatedQuery || req.query
        );

        res.status(200).json({
            success: true,
            count: roadClosures.length,
            roadClosures
        });
    } catch (error) {
        next(error);
    }
};

export const getActiveRoadClosures = async (req, res, next) => {
    try {
        const roadClosures = await getActiveRoadClosuresService();

        res.status(200).json({
            success: true,
            count: roadClosures.length,
            roadClosures
        });
    } catch (error) {
        next(error);
    }
};

export const getRoadClosureById = async (req, res, next) => {
    try {
        const roadClosure = await getRoadClosureByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Road closure fetched successfully",
            roadClosure
        });
    } catch (error) {
        next(error);
    }
};

export const updateRoadClosure = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const roadClosure = await updateRoadClosureService(
            req.params.id,
            req.body
        );

        if (io) emitRoadClosureUpdated(io, roadClosure);

        res.status(200).json({
            success: true,
            message: "Road closure updated successfully",
            roadClosure
        });
    } catch (error) {
        next(error);
    }
};

export const updateRoadClosureStatus = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const roadClosure = await updateRoadClosureStatusService(
            req.params.id,
            req.body.status
        );

        if (io) emitRoadClosureUpdated(io, roadClosure);

        res.status(200).json({
            success: true,
            message: "Road closure status updated successfully",
            roadClosure
        });
    } catch (error) {
        next(error);
    }
};

export const deleteRoadClosure = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const roadClosure = await deleteRoadClosureService(req.params.id);

        if (io) emitRoadClosureDeleted(io, roadClosure);

        res.status(200).json({
            success: true,
            message: "Road closure deleted successfully",
            roadClosure
        });
    } catch (error) {
        next(error);
    }
};
