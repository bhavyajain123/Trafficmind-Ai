import mongoose from "mongoose";

const junctionSchema= new mongoose.Schema({

    junctionId:{type:String, required:true, unique:true, trim:true, uppercase:true},
    name:{type:String, required:true, trim:true},
    description:{type:String, trim :true, default:""},
    location:{
        address:{type:String, required:true, trim:true},
        latitude:{type:Number, required:true, min:-90, max:90},
        longitude:{type:Number, required:true, min:-180, max:180}
    },

    roadsConnected:{type:Number, default:4, min:2},
    signalStatus:{type:String, enum:["working","faulty","manual","notInstalled"], default:"working"},

    status:{type:String, enum:["active","inactive","maintenance"], default:"active"},

isActive: {
    type: Boolean,
    default: true
},
    installedAt:{type:Date, default:Date.now}
},{timestamps:true}

);
junctionSchema.index({ status: 1, isActive: 1 });
junctionSchema.index({
    "location.latitude": 1,
    "location.longitude": 1
});

const Junction = mongoose.model("Junction", junctionSchema);

export default Junction;