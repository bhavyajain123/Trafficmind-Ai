import User from "../models/User.js";

const createError=(message, statusCode)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

export const getAllUsers= async(page=1, limit=10, role)=>{
    const filter={};

    if(role){
        filter.role= role;
    }
    const skip=(page-1)*limit;

    const[users, totalUsers]= await Promise.all([
        User.find(filter)
        .select("-password")
        .sort({createdAt:-1})
        .skip(skip)
        .limit(limit),

        User.countDocuments(filter)
    ]);

    return {
        users, pagination:{totalUsers, currentPage:page, totalPages:Math.ceil(totalUsers/limit), limit}
    };
};

export const getUserById= async(userId)=>{
    const user= await User.findById(userId);

    if(!user){
        throw createError("user not found", 404);
    }
    return user;
};

export const updateMyProfile = async (userId, data) => {
    const allowedUpdates = {};
    if (data.name !== undefined) {
        allowedUpdates.name = data.name;
    }

    if (data.email !== undefined) {
        const email = data.email.toLowerCase().trim();
        const existingUser = await User.findOne({
            email,
            _id: { $ne: userId }
        });

        if (existingUser){
            throw createError("Email already registered", 409);
        }

        allowedUpdates.email = email;
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: allowedUpdates },
        { new: true, runValidators: true }
    );

    if (!user) {
        throw createError("User not found", 404);
    }

    return user;
};

export const updateUserStatus = async (userId, isActive, adminId) => {
    if (userId.toString() === adminId.toString()) {
        throw createError("Admin cannot deactivate their own account", 400);
    }

    const user = await User.findById(userId);

    if (!user) {
        throw createError("User not found", 404);
    }

    if (user.role === "admin") {
        throw createError("Admin account status cannot be changed", 403);
    }
    user.isActive = isActive;
    await user.save();

    return user;
};