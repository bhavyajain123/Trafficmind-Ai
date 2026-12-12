
import mongoose from "mongoose";
const roadClosureSchema = new mongoose.Schema(
    {
        roadName: {type: String,required: true,trim: true},
        description: {type: String, required: true,trim: true, maxlength: 1000},
        reason: { type: String,enum: ["construction","accident","maintenance","public_event","emergency","other"],
            required: true
        },

        closureType: {type: String,enum: ["full", "partial"],default: "full"},

        affectedJunctions: [
            { type: mongoose.Schema.Types.ObjectId,ref: "Junction"}
        ],

        startLocation: {type: String,required: true,trim: true},
        endLocation: {type: String,required: true,trim: true},
        diversionRoute: {type: String,trim: true, default: ""},
        startTime: {type: Date, required: true},
        expectedEndTime: {type: Date, required: true},

        actualEndTime: {type: Date,default: null},

        status: {
            type: String,
            enum: ["scheduled","active","completed","cancelled"],
            default: "scheduled"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);


roadClosureSchema.pre("validate", function () {
    if (
        this.startTime &&
        this.expectedEndTime &&
        this.expectedEndTime <= this.startTime
    ) {
        this.invalidate(
            "expectedEndTime",
            "Expected end time must be after start time"
        );
    }
});


roadClosureSchema.index({ status: 1, startTime: 1 });
roadClosureSchema.index({ affectedJunctions: 1 });
roadClosureSchema.index({ createdAt: -1 });

const RoadClosure = mongoose.model(
    "RoadClosure",
    roadClosureSchema
);

export default RoadClosure;
