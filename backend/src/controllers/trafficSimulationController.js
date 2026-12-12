
import {
    createTrafficSimulationService,
    runTrafficSimulationService,
    getTrafficSimulationsService,
    getTrafficSimulationByIdService,
    cancelTrafficSimulationService
} from "../services/trafficSimulationService.js";


export const createTrafficSimulation = async (req, res, next) => {
    try {
        const simulation = await createTrafficSimulationService({
            ...req.body,
            createdBy: req.user?._id
        });
        return res.status(201).json({
            success: true,
            message: "Traffic simulation created successfully",
            data: simulation
        });
    } catch (error) {
        next(error);
    }
};

export const runTrafficSimulation = async (req, res, next) => {
    try {
        const simulation = await runTrafficSimulationService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Traffic simulation completed successfully",
            data: simulation
        });
    } catch (error) {
        next(error);
    }
};


export const getTrafficSimulations = async (req, res, next) => {
    try {
        const simulations = await getTrafficSimulationsService(req.query);

        return res.status(200).json({
            success: true,
            count: simulations.length,
            data: simulations
        });
    } catch (error) {
        next(error);
    }
};


export const getTrafficSimulationById = async (req, res, next) => {
    try {
        const simulation = await getTrafficSimulationByIdService(req.params.id);

        return res.status(200).json({
            success: true,
            data: simulation
        });
    } catch (error) {
        next(error);
    }
};


export const cancelTrafficSimulation = async (req, res, next) => {
    try {
        const simulation = await cancelTrafficSimulationService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Traffic simulation cancelled successfully",
            data: simulation
        });
    } catch (error) {
        next(error);
    }
};
