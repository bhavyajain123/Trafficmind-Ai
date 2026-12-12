
import TrafficSimulation from "../models/TrafficSimulation.js";
import Junction from "../models/Junction.js";
const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

export const createTrafficSimulationService = async ({
    name,
    description,
    junctionId,
    scenario,
    input,
    createdBy
}) => {
    const junction = await Junction.findOne({junctionId: junctionId.toUpperCase(), status: "active",isActive: true});

    if (!junction) {throw createError("Active junction not found", 404);}

    const simulation = await TrafficSimulation.create({
        simulationId: `SIM-${Date.now()}`,
        name,
        description,
        junctionId: junction.junctionId,
        scenario,
        input,
        status: "draft",
        createdBy: createdBy || null
    });

    return simulation;
};

const calculateSimulationResults = (simulation) => {
    const {vehicleCount,trafficDensity, averageSpeed,simulationDuration,signalTiming} = simulation.input;

    const scenarioMultiplier = {
        normal_traffic: 1,
        heavy_traffic: 1.3,
        peak_hour: 1.5,
        signal_optimization: 0.85,
        emergency_scenario: 1.2
    };

    const multiplier = scenarioMultiplier[simulation.scenario];

    const densityMultiplier = {
        low: 0.8,
        medium: 1,
        high: 1.3
    };

    const densityFactor = densityMultiplier[trafficDensity];

    const totalSignalCycle =
        signalTiming.greenTime +
        signalTiming.yellowTime +
        signalTiming.redTime;

    const greenRatio = signalTiming.greenTime / totalSignalCycle;

    const baseSpeed = averageSpeed ?? 30;

    const estimatedAverageSpeed = Math.max(
        5,
        Math.min(
            120,
            baseSpeed / (multiplier * densityFactor)
        )
    );

    const estimatedWaitingTime =
        (signalTiming.redTime / 2) +
        (vehicleCount / 100) * multiplier * densityFactor * 10;

    const estimatedVehiclesProcessed = Math.min(
        vehicleCount,
        Math.round(
            (simulationDuration / totalSignalCycle) *
            signalTiming.greenTime *
            2 *
            10 *
            greenRatio
        )
    );

    let estimatedCongestionLevel = "low";
    if (multiplier * densityFactor >= 1.3) {
        estimatedCongestionLevel = "high";
    } else if (multiplier * densityFactor >= 1) {
        estimatedCongestionLevel = "medium";
    }

    const speedScore = Math.min(100,(estimatedAverageSpeed / 60) * 100);

    const waitingScore = Math.max(
        0,
        100 - estimatedWaitingTime * 2
    );

    const throughputScore = vehicleCount === 0
        ? 100
        : (estimatedVehiclesProcessed / vehicleCount) * 100;

    const performanceScore = Math.round(
        (speedScore * 0.4) +
        (waitingScore * 0.3) +
        (throughputScore * 0.3)
    );

    return {
        estimatedAverageSpeed: Number(estimatedAverageSpeed.toFixed(2)),
        estimatedWaitingTime: Number(estimatedWaitingTime.toFixed(2)),
        estimatedCongestionLevel,
        estimatedVehiclesProcessed,
        performanceScore: Math.max(0, Math.min(100, performanceScore))
    };
};


export const runTrafficSimulationService = async (id) => {
    const simulation = await TrafficSimulation.findById(id);

    if (!simulation) {
        throw createError("Simulation not found", 404);
    }

    if (!["draft", "queued"].includes(simulation.status)) {
        throw createError(
            "Only draft or queued simulations can be run",
            409
        );
    }

    simulation.status = "running";
    simulation.startedAt = new Date();

    try {
        simulation.results = calculateSimulationResults(simulation);

        simulation.status = "completed";
        simulation.completedAt = new Date();

        await simulation.save();

        return simulation;
    } catch (error) {
        simulation.status = "failed";
        simulation.completedAt = new Date();

        await simulation.save();

        throw error;
    }
};


export const getTrafficSimulationsService = async (filters = {}) => {
    const query = {};

    if (filters.status) query.status = filters.status;
    if (filters.junctionId) {
        query.junctionId = filters.junctionId.toUpperCase();
    }
    if (filters.scenario) query.scenario = filters.scenario;

    return TrafficSimulation.find(query)
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
};


export const getTrafficSimulationByIdService = async (id) => {
    const simulation = await TrafficSimulation.findById(id)
        .populate("createdBy", "name email");

    if (!simulation) {
        throw createError("Simulation not found", 404);
    }

    return simulation;
};


export const cancelTrafficSimulationService = async (id) => {
    const simulation = await TrafficSimulation.findById(id);

    if (!simulation) {
        throw createError("Simulation not found", 404);
    }

    if (!["draft", "queued"].includes(simulation.status)) {
        throw createError(
            "Only draft or queued simulations can be cancelled",
            409
        );
    }

    simulation.status = "cancelled";
    await simulation.save();

    return simulation;
};
