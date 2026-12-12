import Camera from "../models/Camera.js";

const createError=(message, statusCode)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

export const createCamera= async(data)=>{
    const existingCamera= await Camera.findOne({
        cameraId:data.cameraId.toUpperCase()
    });

    if(existingCamera){
        throw createError("camera id already exists", 409);
    }
    const camera= await Camera.create(data);
    return camera;
};

export const getCameras = async (filters = {}) => {
    const query={};

    if(filters.status){
        query.status= filters.status;
    }
    if(filters.isActive !== undefined){
        query.isActive= filters.isActive;
    }
    if(filters.junction){
        query.junction= filters.junction;
    }
return Camera.find(query)
    .populate("junction", "junctionId name location")
    .sort({ createdAt: -1 });
};

export const getCameraById = async (cameraId) => {
    const camera = await Camera.findById(cameraId)
    .populate("junction", "junctionId name location");
    if (!camera) {
        throw createError("Camera not found", 404);
    }
    return camera;
};


export const updateCamera = async (cameraId, data) => {
    const camera = await Camera.findById(cameraId)
    .populate("junction", "junctionId name location");;

    if (!camera) {
        throw createError("Camera not found", 404);
    }
    if (data.cameraId) {
        const existingCamera = await Camera.findOne({
            cameraId: data.cameraId.toUpperCase(),
            _id: { $ne: cameraId }
        });

        if (existingCamera) {
            throw createError("Camera ID already exists", 409);
        }
    }

    Object.assign(camera, data);
    await camera.save();

    return camera;
};


export const updateCameraStatus = async (cameraId, status) => {
    const camera = await Camera.findById(cameraId);

    if (!camera) {throw createError("Camera not found", 404);}

    camera.status = status;
    if (status === "online") {camera.lastOnlineAt = new Date();}
    await camera.save();

    return camera;
};


export const updateCameraActiveStatus = async (cameraId, isActive) => {
    const camera = await Camera.findByIdAndUpdate(cameraId,{ $set: { isActive}}, { new: true, runValidators: true });

    if (!camera) {
        throw createError("Camera not found", 404);
    }

    return camera;
};

export const deleteCamera = async (cameraId) => {
    const camera = await Camera.findByIdAndDelete(cameraId);

    if (!camera) {
        throw createError("Camera not found", 404);
    }

    return camera;
};