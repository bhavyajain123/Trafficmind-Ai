import Junction from "../models/Junction.js";


const createError=(message, statusCode)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

export const createJunction= async(data)=>{
    const existingJunction= await Junction.findOne({
        junctionId:data.junctionId.toUpperCase()
    });
    if(existingJunction){
        throw createError("junction id already exists",409);
    }
    return await Junction.create(data);
};


export const getJunctions = async (filters = {}) => {
    const query = {};

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.isActive !== undefined) {
        query.isActive =
            filters.isActive === "true" ||
            filters.isActive === true;
    }

    return await Junction.find(query).sort({
        createdAt: -1
    });
};


export const getJunctionById= async(junctionId)=>{
    const junction= await Junction.findById(junctionId);

    if(!junction){
        throw createError("junction not found",404);
    }
    return junction;
};

export const updateJunction= async(junctionId, data)=>{
    const junction= await Junction.findById(junctionId);

    if(!junction){
        throw createError("junction not found",404);
    }
    if(data.junctionId){
        const existingJunction= await Junction.findOne({
            junctionId: data.junctionId.toUpperCase(),
            _id:{$ne: junctionId}
        });
        if(existingJunction){
            throw createError("junction id already exists", 409);
        }
    }
    Object.assign(junction,data);
    await junction.save();

    return junction;
};

export const updateJunctionStatus = async (junctionId, status) => {
    const junction = await Junction.findByIdAndUpdate(
        junctionId,
        { $set: {status}},
        { new: true, runValidators: true }
    );

    if (!junction) {throw createError("Junction not found", 404);}
    return junction;
};


export const updateSignalStatus = async (junctionId, signalStatus) => {
    const junction = await Junction.findByIdAndUpdate(
        junctionId,
        { $set: {signalStatus} },
    {new: true, runValidators: true}
    );
    if (!junction){
        throw createError("Junction not found", 404);
    }

    return junction;
};

export const updateJunctionActiveStatus = async (junctionId, isActive) => {
    const junction = await Junction.findByIdAndUpdate(
        junctionId,
        { $set: { isActive } },
        { new: true, runValidators: true }
    );

    if (!junction) {
        throw createError("Junction not found", 404);
    }

    return junction;
};


export const deleteJunction = async (junctionId) => {
    const junction = await Junction.findById(junctionId);

    if (!junction){
        throw createError("Junction not found", 404);
    }

   
    const Camera = (await import("../models/Camera.js")).default;
    const linkedCamera = await Camera.exists({ junction: junctionId });

    if (linkedCamera) {
        throw createError(
            "Cannot delete junction because cameras are linked to it",
            409
        );
    }

    await junction.deleteOne();
    return junction;
};