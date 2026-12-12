
import {
    createAccident as createAccidentService,
    getAccidents as getAccidentsService,
    getAccidentById as getAccidentByIdService,
    updateAccidentInvestigation as updateAccidentInvestigationService
} from "../services/accidentService.js";

export const createAccident=async (req,res,next)=>{
    try{
        const accident= await createAccidentService(req.body, req.user);

        res.status(201).json({
            success:true,
            message:"accident record created successfully",
            accident
        });
    }catch(error){
        next(error);
    }
};

export const getAccidents= async(req, res,next)=>{
    try{
        const accidents= await getAccidentsService(req.user);
        res.status(200).json({
            success:true,
            message:"accident fetched successfully",
            count:accidents.length,
            accidents
        });
    }catch(error){
        next(error);
    }
};

export const getAccidentById= async(req, res,next)=>{
    try{
        const accident= await getAccidentByIdService(req.params.id, req.user);

        res.status(200).json({
            success:true,
            message:"accident fetched successfully",
            accident
        });
    }catch(error){
        next(error);
    }
};

export const updateAccidentInvestigation= async(req, res, next)=>{
    try{
        const accident= await updateAccidentInvestigationService( req.params.id, req.body, req.user);

        res.status(200).json({
            success:true,
            message:"accident investigation updated successfully",
            accident
        });
  
    }
          catch(error){
            next(error);
        }
};