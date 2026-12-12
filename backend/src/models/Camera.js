import mongoose from "mongoose";
const cameraSchema= new mongoose.Schema({

    cameraId:{type:String, required:true, unique:true, trim:true, uppercase:true},
    name:{type:String, required:true, trim:true},
    description:{type:String, trim:true, default:""},

    location:{
        address:{type:String, required:true, trim:true},
        latitude:{type:Number, required:true, min:-90, max:90},
        longitude:{type:Number, required:true, min:-180, max:180}
    },

    junction:{type:mongoose.Schema.Types.ObjectId,ref:"Junction", default:null},
    streamUrl:{type:String, trim:true, default:""},
    status:{type:String, enum:["online","offline","maintenance"], default:"offline"},
    isActive:{type:Boolean, default:true},
    installedAt:{type:Date, default:null}
},{timestamps:true}

);

cameraSchema.index({ status: 1, isActive: 1 });
cameraSchema.index({ "location.latitude": 1, "location.longitude": 1 });
const Camera = mongoose.model("Camera", cameraSchema);

export default Camera;