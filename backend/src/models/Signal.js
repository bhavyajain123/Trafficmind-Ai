import mongoose from "mongoose";

const signalSchema= new mongoose.Schema({
    signalId:{type:String, required:true, unique:true, uppercase:true, trim:true},
    name:{type:String,required:true, trim:true},
    junction:{type:mongoose.Schema.Types.ObjectId, ref:"Junction", required:true},
    signalType:{type:String, enum:["traffic","pedestrian","smart"], default:"traffic"},

 status: {type: String,enum: ["working", "faulty", "maintenance"],default: "working"},

    timing:{
        red:{type:Number, default:60,min:0},
        yellow:{type:Number, default:5,min:0},
        green:{type:Number,default:45,min:0}
    },
    currentPhase:{type:String, enum:["red","yellow","green"],default:"red"},
    isActive:{type:Boolean, default:true},
    installedAt:{type:Date, default:Date.now},

    lastMaintenanceAt:{type:Date, default:null}
},{timestamps:true}


);
signalSchema.index({ junction: 1, status: 1 });
signalSchema.index({ isActive: 1 });

const Signal = mongoose.model("Signal", signalSchema);

export default Signal;