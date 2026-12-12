import mongoose from "mongoose";


const vehicleSchema= new mongoose.Schema({
    registrationNumber:{type:String, required:true, unique:true, uppercase:true, trim:true},
    vehicleType:{type:String, enum:["car","bike","bus","truck","auto","ambulance","other"], required:true},

    ownerName:{type:String, required:true, trim:true},
    ownerPhone:{type:String, trim:true},
    brand:{type:String, trim:true},
    model:{type:String, trim:true},
    color:{type:String, trim:true},
    registrationState: { type: String, trim: true },

    isActive:{type:Boolean, default:true},

    registeredBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true}
},{timestamps:true}


);
vehicleSchema.index({ vehicleType: 1, isActive: 1 });
const Vehicle =mongoose.model("Vehicle", vehicleSchema);

export default Vehicle;