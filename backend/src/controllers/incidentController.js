
import{
    createIncident as createIncidentService,
    getIncidents as getIncidentsService,
    getIncidentById as getIncidentByIdService,
    updateIncidentStatus as updateIncidentStatusService,
    assignOfficer as assignOfficerService,
    deleteIncident as deleteIncidentService
} from "../services/incidentService.js";

const createIncident= async(req, res,next)=>{
    try{
        const incident= await createIncidentService(req.body, req.user._id);

        res.status(201).json({success:true, message:"traffic incident reported successfully", incident});
    }catch(error){
        next(error);
    }
};

const getIncidents= async(req, res,next)=>{
    try{
        const incidents= await getIncidentsService(req.user);
        res.status(200).json({
            success:true,
            count:incidents.length,
            incidents
        });
    }catch(error){
        next(error);
    }
};

const getIncidentById= async(req, res, next)=>{
    try{
        const incident= await getIncidentByIdService(req.params.id,req.user);

        res.status(200).json({success:true, incident});
    }catch(error){
        next(error);
    }
};

const updateIncidentStatus= async(req, res, next)=>{
    try{
        const incident= await updateIncidentStatusService(
            req.params.id,
            req.body.status,
            req.user
        );

        res.status(200).json({
            success:true,
            message:"incident status update successfully",
            incident
        });
    }catch(error){
        next(error);
    }
};

const assignOfficer= async(req, res, next)=>{
    try{
        const incident= await assignOfficerService(
            req.params.id,
            req.body.officerId
        );

        res.status(200).json({
            success:true,
            message:"officer assigned successfully",
            incident
        });
    }catch(error){
        next(error);
    }
};

const deleteIncident = async (req, res, next) => {
    try {
        await deleteIncidentService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Incident deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

export {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncidentStatus,
    assignOfficer,
    deleteIncident
};

