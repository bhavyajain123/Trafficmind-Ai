import mongoose from "mongoose";

const greenCorridorSchema= new mongoose.Schema({
    corridorId:{type:String,unique:true, trim:true, uppercase:true},
    vehicleType:{type:String, enum:["ambulance","fire_brigade","police","other"], required:true},
    vehicleNumber:{type:String, required:true, trim:true, uppercase:true},
    sourceJunctionId:{type:String, required:true, trim:true, uppercase:true},
    destinationJunctionId:{type:String, required:true, trim:true, uppercase:true},
    status:{type:String, enum:["requested","active","completed","cancelled"], default:"requested"},
    priority:{type:String, enum:["high","critical"], default:"critical"},
    routeGeometry:{type:mongoose.Schema.Types.Mixed, default:null},
    estimatedDuration:{type:Number,default:null, min:0},
    actualDuration:{type:Number, default:null, min:0},
    requestedBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", default:null},
    activatedAt:{type:Date, default:null},
    completedAt:{type:Date, default:null}
},{timestamps:true}


);
greenCorridorSchema.index({ status: 1, createdAt: -1 });
greenCorridorSchema.index({ vehicleNumber: 1 });
const GreenCorridor = mongoose.model("GreenCorridor",greenCorridorSchema);

export default GreenCorridor;