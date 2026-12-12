
import mongoose from "mongoose";
const notificationSchema = new mongoose.Schema(
    {
        recipient: {type: mongoose.Schema.Types.ObjectId,ref: "User",required: [true, "Notification recipient is required"],index: true},
        title: {type: String,required: [true, "Notification title is required"],trim: true,maxlength: 150},
        message: {type: String,required: [true, "Notification message is required"],trim: true,maxlength: 1000},

        type: { type: String,enum: ["incident","emergency", "traffic","signal","accident","system" ],
            required: [true, "Notification type is required"]
        },

        priority: {type: String, enum: ["low", "medium", "high", "critical"],default: "medium" },

        relatedEntity: {
            entityType: {
                type: String,
                enum: ["Incident","Emergency","Traffic","Signal","Accident" ]
            },

            entityId: {
                type: mongoose.Schema.Types.ObjectId
            }
        },

        isRead: {type: Boolean,default: false,index: true},

        readAt: {type: Date,default: null}
    },
    {
        timestamps: true,
        versionKey: false
    }
);


notificationSchema.index({
    recipient: 1,
    isRead: 1,
    createdAt: -1
});

notificationSchema.index({
    recipient: 1,
    createdAt: -1
});

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;
