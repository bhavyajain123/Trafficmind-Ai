
import {createPrediction,getPredictions,getPredictionById,getJunctionPredictions,updatePrediction,deletePrediction} from "../services/predictionService.js";

export const createPredictionController = async (req, res, next) => {
    try {
        const prediction = await createPrediction(req.body);

        return res.status(201).json({
            success: true,
            message: "Prediction created successfully",
            data: { prediction }
        });
    } catch (error) {
        next(error);
    }
};


export const getPredictionsController = async (req, res, next) => {
    try {
        const result = await getPredictions(req.query);

        return res.status(200).json({
            success: true,
            message: "Predictions fetched successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};


export const getPredictionByIdController = async (req, res, next) => {
    try {
        const prediction = await getPredictionById(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Prediction fetched successfully",
            data: { prediction }
        });
    } catch (error) {
        next(error);
    }
};


export const getJunctionPredictionsController = async (req, res, next) => {
    try {
        const result = await getJunctionPredictions(req.params.junctionId,req.query);

        return res.status(200).json({
            success: true,
            message: "Junction predictions fetched successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};


export const updatePredictionController = async (req, res, next) => {
    try {
        const prediction = await updatePrediction(req.params.id,req.body);

        return res.status(200).json({
            success: true,
            message: "Prediction updated successfully",
            data: { prediction }
        });
    } catch (error) {
        next(error);
    }
};


export const deletePredictionController = async (req, res, next) => {
    try {
        await deletePrediction(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Prediction deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
