import {
    getAdminDashboard as getAdminDashboardService,
    getOfficerDashboard as getOfficerDashboardService,
    getCitizenDashboard as getCitizenDashboardService
} from "../services/dashboardService.js";

export const getAdminDashboard= async(req, res, next)=>{
    try{
        const data= await getAdminDashboardService();

        res.status(200).json({
            success:true,
            message:"Admin dashboard fetched successfully",
            data
        });

    }catch(error){
        next(error);
    }
};

export const getOfficerDashboard= async(req, res,next)=>{
    try{
        const data= await getOfficerDashboardService(req.user._id);

        res.status(200).json({
            success:true,
            message:"officer dashboard fetched successfully",
            data
        });
    }catch(error){
        next(error);
    }

        };
            export const getCitizenDashboard= async(req, res, next)=>{
        try{
            const data= await getCitizenDashboardService(req.user._id);

            res.status(200).json({
                success:true,
                message:"citizen dashboard fetched successfully",
                data
            });
        }catch(error){
            next(error);
    }
};