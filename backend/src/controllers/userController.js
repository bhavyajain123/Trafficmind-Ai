import {
    getAllUsers as getAllUsersService,
    getUserById as getUserByIdService,
    updateMyProfile as updateMyProfileService,
    updateUserStatus as updateUserStatusService
} from "../services/userService.js";

export const getAllUsers= async(req, res,next)=>{
    try{
        const page= Math.max(1,parseInt(req.query.page) ||1);
        const limit= Math.min(100, Math.max(1, parseInt(req.query.limit)||10));
        const{role}= req.query;

        const data= await getAllUsersService(page, limit,role);
        res.status(200).json({
            success:true,
            message:"user fetched successfully",
            data
        });

    }catch(error){
        next(error);
    }
};

export const getUserById= async(req, res,next)=>{
    try{
        const user= await getUserByIdService(req.params.id);

        res.status(200).json({
            success:true,
            message:"user fetched successfully",
            user
        });
    }catch(error){
        next(error);
    }
};

export const updateMyProfile= async(req, res,next)=>{
    try{
        const user= await updateMyProfileService(req.user._id, req.body);

        res.status(200).json({
            success:true,
            message:"profile updated successfully",
            user
        });
    }catch(error){
        next(error);
    }
};

export const updateUserStatus = async (req, res, next) => {
    try {
        const user = await updateUserStatusService(
            req.params.id,
            req.body.isActive,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "User status updated successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};