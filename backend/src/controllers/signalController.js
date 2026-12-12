
import {
    createSignal as createSignalService,
    getSignals as getSignalsService,
    getSignalById as getSignalByIdService,
    updateSignal as updateSignalService,
    updateSignalStatus as updateSignalStatusService,
    updateSignalTiming as updateSignalTimingService,
    updateSignalActiveStatus as updateSignalActiveStatusService,
    deleteSignal as deleteSignalService
} from "../services/signalService.js";

export const createSignal = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await createSignalService(
            req.body,
            io
        );

        res.status(201).json({
            success: true,
            message: "Signal created successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const getSignals = async (req, res, next) => {
    try {
        const signals = await getSignalsService(req.query);

        res.status(200).json({
            success: true,
            count: signals.length,
            signals
        });
    } catch (error) {
        next(error);
    }
};

export const getSignalById = async (req, res, next) => {
    try {
        const signal = await getSignalByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Signal fetched successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const updateSignal = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await updateSignalService(
            req.params.id,
            req.body,
            io
        );

        res.status(200).json({
            success: true,
            message: "Signal updated successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const updateSignalStatus = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await updateSignalStatusService(
            req.params.id,
            req.body.status,
            io
        );

        res.status(200).json({
            success: true,
            message: "Signal status updated successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const updateSignalTiming = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await updateSignalTimingService(
            req.params.id,
            req.body.timing,
            io
        );

        res.status(200).json({
            success: true,
            message: "Signal timing updated successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const updateSignalActiveStatus = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await updateSignalActiveStatusService(
            req.params.id,
            req.body.isActive,
            io
        );

        res.status(200).json({
            success: true,
            message: "Signal active status updated successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};

export const deleteSignal = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const signal = await deleteSignalService(
            req.params.id,
            io
        );

        res.status(200).json({
            success: true,
            message: "Signal deleted successfully",
            signal
        });
    } catch (error) {
        next(error);
    }
};
