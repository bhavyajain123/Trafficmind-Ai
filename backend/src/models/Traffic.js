import mongoose from "mongoose";

const trafficSchema= new mongoose.Schema({
    
    junction:{type:mongoose.Schema.Types.ObjectId, ref:"Junction", required:true},
    trafficDensity:{type:String, enum:["low","medium","high"], required:true},
    vehicleCount:{type:Number, required:true, min:0},
    averageSpeed:{type:Number, required:true, min:0},
    congestionLevel:{type:String, enum:["low","medium","high"], required:true},

    predictedTraffic:{type:String, enum:["low","medium","high"], required:true},

    predictionTime:{type:Date, required:true},
    modelVersion:{type:String, default:"v1"},
    source:{type:String, enum:["ml","manual"], default:"manual"}
},{timestamps:true}

);

trafficSchema.index({ junction: 1, predictionTime: -1 });
trafficSchema.index({ congestionLevel: 1, predictionTime: -1 });

const Traffic = mongoose.model("Traffic", trafficSchema);

export default Traffic;