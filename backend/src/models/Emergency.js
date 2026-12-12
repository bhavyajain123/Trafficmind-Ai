import mongoose from "mongoose";

const emergencySchema= new mongoose.Schema({
    emergencyId:{type:String, required:true,unique:true, trim:true, uppercase:true},
    emergencyType:{type:String, enum:["medical","fire","accident","crime","traffic","other"], required:true},
    title:{type:String, required:true, trim:true},
    description:{type:String, required:true, trim:true},
    priority:{type:String, enum:["low","medium","high","critical"], default:"high"},

    location:{ 
        address:{type:String, required:true, trim:true},
        latitude:{type:Number, required:true, min:-90, max:90},
        longitude:{type:Number, required:true, min:-180, max:180}
    },
    status:{type:String, enum:["pending","acknowledged","dispatched","onScene","resolved","cancelled"], default:"pending"},

    reportedBy:{type:mongoose.Schema.Types.ObjectId,ref:"User", required:true},

    assignedOfficer:{type:mongoose.Schema.Types.ObjectId, ref:"User", default:null},
    relatedIncident:{type:mongoose.Schema.Types.ObjectId, ref:"Incident", default:null},
    responseNotes:{type:String, trim:true, default:""},
    acknowledgedAt:{type:Date, default:null},
    dispatchedAt:{type:Date, default:null},
    arrivedAt:{type:Date, default:null},
    resolvedAt:{type:Date, default:null}
},{timestamps:true}

);
emergencySchema.index({ status: 1, priority: 1, createdAt: -1 });
emergencySchema.index({ assignedOfficer: 1, status: 1 });
emergencySchema.index({ reportedBy: 1, createdAt: -1 });
emergencySchema.index({
    "location.latitude": 1,
    "location.longitude": 1
});

const Emergency = mongoose.model("Emergency", emergencySchema);

export default Emergency;