import GreenCorridor  from "../models/GreenCorridor.js";

import { getRoutesBetweenJunctions } from "./routeOptimizationService.js";
const createError=(message, statusCode= 400)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

export const createGreenCorridorService= async({
     vehicleType,
    vehicleNumber,
    sourceJunctionId,
    destinationJunctionId,
    requestedBy
})=>{
    const routeResult= await getRoutesBetweenJunctions({sourceJunctionId, destinationJunctionId});
    const bestRoute= routeResult.optimization.bestRoute;

    if(!bestRoute){
        throw createError("no availabe route for this emergency vehicle",409);
    }

    const corridor= await GreenCorridor.create({
         corridorId: `GC-${Date.now()}`,
        vehicleType,
        vehicleNumber,
        sourceJunctionId: routeResult.source.junctionId,
        destinationJunctionId: routeResult.destination.junctionId,
        status: "requested",
        priority: "critical",
        routeGeometry: bestRoute.geometry,
        estimatedDuration: bestRoute.durationSeconds,
        requestedBy: requestedBy || null
    });
    return corridor;
};


export const getGreenCorridorsService = async (filter = {}) => {
    const query = {};

    if (filter.status) {
        query.status = filter.status;
    }

    if (filter.vehicleType) {
        query.vehicleType = filter.vehicleType;
    }

    return GreenCorridor.find(query)
        .populate("requestedBy", "name email")
        .sort({ createdAt: -1 });
};


export const getGreenCorridorByIdService = async (id) => {
    const corridor = await GreenCorridor.findById(id)
        .populate("requestedBy", "name email");

    if (!corridor) {
        throw createError("Green corridor not found", 404);
    }

    return corridor;
};
export const updateGreenCorridorStatusService = async (id, status) => {
    const corridor = await GreenCorridor.findById(id);

    if (!corridor) {
        throw createError("Green corridor not found", 404);
    }

    if (corridor.status === "completed" || corridor.status === "cancelled") {
        throw createError(
            "This green corridor is already closed",
            409
        );
    }

    if (status === "active") {
        if (corridor.status !== "requested") {
            throw createError(
                "Only requested corridors can be activated",
                409
            );
        }

        corridor.activatedAt = new Date();
    }

    if (status === "completed") {
        if (corridor.status !== "active") {
            throw createError(
                "Only active corridors can be completed",
                409
            );
        }

        corridor.completedAt = new Date();

        if (corridor.activatedAt) {
            corridor.actualDuration = Math.max(
                0,
                Math.round(
                    (corridor.completedAt - corridor.activatedAt) / 1000
                )
            );
        }
    }

    if (status === "cancelled") {
        corridor.completedAt = new Date();
    }

    corridor.status = status;

    await corridor.save();

    return corridor;
};

export const deleteGreenCorridorService= async(id)=>{
    const corridor= await GreenCorridor.findById(id);

    if(!corridor){
        throw createError("green corridor not found", 404);
    }
    if(corridor.status === "active"){
        throw createError("active corrdior cant be deleted", 409);
    }
      await GreenCorridor.findByIdAndDelete(id);

    return corridor;
}