
import {
    createEmergency as createEmergencyService,
    getEmergencies as getEmergenciesService,
    getEmergencyById as getEmergencyByIdService,
    assignEmergency as assignEmergencyService,
    updateEmergencyStatus as updateEmergencyStatusService,
    updateEmergencyNotes as updateEmergencyNotesService
} from "../services/emergencyService.js";


export const createEmergency = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const emergency = await createEmergencyService(
            req.body,
            req.user._id,
            io
        );

        res.status(201).json({
            success: true,
            message: "Emergency reported successfully",
            emergency
        });
    } catch (error) {
        next(error);
    }
};


export const getEmergencies = async (req, res, next) => {
    try {
        const emergencies = await getEmergenciesService(req.user);

        res.status(200).json({
            success: true,
            count: emergencies.length,
            emergencies
        });
    } catch (error) {
        next(error);
    }
};


export const getEmergencyById = async (req, res, next) => {
    try {
        const emergency = await getEmergencyByIdService(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            message: "Emergency fetched successfully",
            emergency
        });
    } catch (error) {
        next(error);
    }
};


export const assignEmergency = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const emergency = await assignEmergencyService(
            req.params.id,
            req.body.officerId,
            io
        );

        res.status(200).json({
            success: true,
            message: "Emergency assigned successfully",
            emergency
        });
    } catch (error) {
        next(error);
    }
};


export const updateEmergencyStatus = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const emergency = await updateEmergencyStatusService(
            req.params.id,
            req.body.status,
            req.user,
            io
        );

        res.status(200).json({
            success: true,
            message: "Emergency status updated successfully",
            emergency
        });
    } catch (error) {
        next(error);
    }
};


export const updateEmergencyNotes = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const emergency = await updateEmergencyNotesService(
            req.params.id,
            req.body.responseNotes,
            req.user,
            io
        );

        res.status(200).json({
            success: true,
            message: "Emergency response notes updated successfully",
            emergency
        });
    } catch (error) {
        next(error);
    }
};
