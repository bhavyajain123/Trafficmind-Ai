import {getRoutesBetweenJunctions} from "../services/routeOptimizationService.js";

export const optimizeRoute= async(req,res,next)=>{
    try{
        const{sourceJunctionId, destinationJunctionId}= req.body;
        const result= await getRoutesBetweenJunctions({sourceJunctionId, destinationJunctionId});

        return res.status(200).json({
            success:true,
            message:"route optimization completed successfully",
            data:result
        });
    }catch(error){
        next(error);
    }
};