import {
    createTrafficRecord as createTrafficRecordService,
    getTrafficRecords as getTrafficRecordsService,
    getTrafficRecordById as getTrafficRecordByIdService,
    deleteTrafficRecord as deleteTrafficRecordService
} from "../services/trafficService.js";

export const createTrafficRecord = async (req, res, next) => {
    try {
     const io = req.app.get("io");

const traffic = await createTrafficRecordService(req.body, io);

        res.status(201).json({
            success: true,
            message: "Traffic record created successfully",
            traffic
        });
    } catch (error) {
        next(error);
    }
};

export const getTrafficRecords = async (req, res, next) => {
    try {
        const trafficRecords = await getTrafficRecordsService(req.query);

        res.status(200).json({
            success: true,
            count: trafficRecords.length,
            trafficRecords
        });
    } catch (error) {
        next(error);
    }
};

export const getTrafficRecordById = async (req, res, next) => {
    try {
        const traffic = await getTrafficRecordByIdService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Traffic record fetched successfully",
            traffic
        });
    } catch (error) {
        next(error);
    }
};

export const deleteTrafficRecord = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const traffic = await deleteTrafficRecordService(
            req.params.id,
            io
        );

        res.status(200).json({
            success: true,
            message: "Traffic record deleted successfully",
            traffic
        });
    } catch (error) {
        next(error);
    }
};