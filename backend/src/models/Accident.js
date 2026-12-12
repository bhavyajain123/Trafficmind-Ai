import mongoose from "mongoose";

const accidentSchema= new mongoose.Schema({
    incident:{type:mongoose.Schema.Types.ObjectId, ref:"Incident", required:true},
    accidentType:{type:String, enum:["collision","hitAndRun","pedestrian","vehicleOverturn","fire","other"], required:true},
    vehiclesInvolved:{type:Number, default:1, min:1},
    injuries:{type:Number, default:0, min:0},
    fatalities:{type:Number, default:0, min:0},
    investigationStatus:{type:String, enum:["pending","investigating","completed"], default:"pending"},
    investigationNotes:{type:String, trim:true, default:""},
    reportedBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},
    investigatedBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", default:null},

    accidentDate:{type:Date, default:Date.now}
},{timestamps:true}

);
accidentSchema.index({ incident: 1 }, { unique: true });
accidentSchema.index({ investigationStatus: 1, createdAt: -1 });

const Accident = mongoose.model("Accident", accidentSchema);

export default Accident;