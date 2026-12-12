
import {
    createCamera as createCameraService,
    getCameras as getCamerasService,
    getCameraById as getCameraByIdService,
    updateCamera as updateCameraService,
    updateCameraStatus as updateCameraStatusService,
    updateCameraActiveStatus as updateCameraActiveStatusService,
    deleteCamera as deleteCameraService
} from "../services/cameraService.js";

const emitCameraEvent = (req, event, data) => {
    const io = req.app.get("io");

    if (io) {
        io.emit(event, data);
    }
};

export const createCamera = async (req, res, next) => {
    try {
        const camera = await createCameraService(req.body);

        emitCameraEvent(req, "camera:created", camera);

        res.status(201).json({
            success: true,
            message: "camera created successfully",
            camera
        });
    } catch (error) {
        next(error);
    }
};

export const getCameras = async (req, res, next) => {
    try {
        const cameras = await getCamerasService(req.query);

        res.status(200).json({
            success: true,
            message: "cameras fetched successfully",
            count: cameras.length,
            cameras
        });
    } catch (error) {
        next(error);
    }
};

export const getCameraById = async (req, res, next) => {
    try {
        const camera = await getCameraByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Camera fetched successfully",
            camera
        });
    } catch (error) {
        next(error);
    }
};

export const updateCamera = async (req, res, next) => {
    try {
        const camera = await updateCameraService(
            req.params.id,
            req.body
        );

        emitCameraEvent(req, "camera:updated", camera);

        res.status(200).json({
            success: true,
            message: "camera updated successfully",
            camera
        });
    } catch (error) {
        next(error);
    }
};

export const updateCameraStatus = async (req, res, next) => {
    try {
        const camera = await updateCameraStatusService(
            req.params.id,
            req.body.status
        );

        emitCameraEvent(req, "camera:statusChanged", camera);

        res.status(200).json({
            success: true,
            message: "camera updated successfully",
            camera
        });
    } catch (error) {
        next(error);
    }
};

export const updateCameraActiveStatus = async (req, res, next) => {
    try {
        const camera = await updateCameraActiveStatusService(
            req.params.id,
            req.body.isActive
        );

        emitCameraEvent(req, "camera:activeChanged", camera);

        res.status(200).json({
            success: true,
            message: "Camera active status updated successfully",
            camera
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCamera = async (req, res, next) => {
    try {
        const camera = await deleteCameraService(req.params.id);

        emitCameraEvent(req, "camera:deleted", {
            _id: camera._id
        });

        res.status(200).json({
            success: true,
            message: "Camera deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
