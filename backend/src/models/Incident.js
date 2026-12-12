import mongoose from "mongoose";

const incidentSchema= new mongoose.Schema({

    title:{type:String, required:true, trim:true, maxlength:120},
    description:{type:String, required:true, trim:true, maxlength:2000},
    
    incidentType:{type:String, enum:["accident","trafficJam","roadBlockage","signalFailure","roadDamage","other"], required:true},

severity:{type:String, enum:["low","medium","high","critical"], default:"medium"},

location:{
    address:{type:String ,required:true, trim:true},
    latitude:{type:Number, required:true, min:-90, max:90},
    longitude:{type:Number, required:true, min:-180, max:180}
},
imageUrl:{type:String, default:null},
status:{type:String, enum:["reported","verified","assigned","inProgress","resolved","rejected"], default:"reported"},

reportedBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},

assignedOfficer:{type:mongoose.Schema.Types.ObjectId, ref:"User", default:null},
resolvedAt:{type:Date, default:null}
},
{timestamps:true}

);

incidentSchema.index({"location.latitude":1, "location.longitude":1});

incidentSchema.index({status:1, createdAt:-1});
incidentSchema.index({assignedOfficer:1, status:1});

export default mongoose.model("Incident", incidentSchema);