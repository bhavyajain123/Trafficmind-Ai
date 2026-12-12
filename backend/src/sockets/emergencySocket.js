
import mongoose from "mongoose";
import Emergency from "../models/Emergency.js";

export const registerEmergencySocket = (io, socket) => {
    console.log("Emergency socket registered:", socket.id);

   
    socket.on("emergency:join", async (emergencyId) => {
        try {
            if (
                typeof emergencyId !== "string" ||
                !mongoose.isValidObjectId(emergencyId)
            ) {
                return socket.emit("socket:error", {
                    message: "Valid emergency ID is required"
                });
            }

            const emergency = await Emergency.findById(emergencyId)
                .select("reportedBy assignedOfficer");

            if (!emergency) {
                return socket.emit("socket:error", {
                    message: "Emergency not found"
                });
            }

            const userId = socket.user._id.toString();

            const isAdmin = socket.user.role === "admin";

            const isReporter =
                emergency.reportedBy?.toString() === userId;

            const isAssignedOfficer =
                emergency.assignedOfficer?.toString() === userId;

            if (!isAdmin && !isReporter && !isAssignedOfficer) {
                return socket.emit("socket:error", {
                    message: "You are not authorized to access this emergency"
                });
            }

            await socket.join(`emergency:${emergencyId}`);

            socket.emit("emergency:joined", {
                success: true,
                message: "Joined emergency room successfully",
                emergencyId
            });
        } catch (error) {
            console.error("Emergency room join error:", error);

            socket.emit("socket:error", {
                message: "Unable to join emergency room"
            });
        }
    });

   
    socket.on("emergency:leave", async (emergencyId) => {
        if (
            typeof emergencyId !== "string" ||
            !mongoose.isValidObjectId(emergencyId)
        ) {
            return;
        }

        await socket.leave(`emergency:${emergencyId}`);

        socket.emit("emergency:left", {
            success: true,
            emergencyId
        });
    });
};


const getId = (value) => {
    return value?._id?.toString() || value?.toString();
};


export const emitEmergencyCreated = (io, emergency) => {
    const reporterId = getId(emergency.reportedBy);

    io.to("emergency:admins")
        .to(`user:${reporterId}`)
        .emit("emergency:created", {
            emergency
        });
};


export const emitEmergencyAssigned = (io, emergency) => {
    const emergencyId = getId(emergency._id);
    const reporterId = getId(emergency.reportedBy);
    const officerId = getId(emergency.assignedOfficer);

    io.to(`emergency:${emergencyId}`)
        .to("emergency:admins")
        .to(`user:${reporterId}`)
        .to(`user:${officerId}`)
        .emit("emergency:assigned", {
            emergency
        });
};


export const emitEmergencyStatusChanged = (io, emergency) => {
    const emergencyId = getId(emergency._id);
    const reporterId = getId(emergency.reportedBy);
    const officerId = getId(emergency.assignedOfficer);

    io.to(`emergency:${emergencyId}`)
        .to("emergency:admins")
        .to(`user:${reporterId}`)
        .to(`user:${officerId}`)
        .emit("emergency:statusChanged", {
            emergencyId,
            status: emergency.status,
            emergency
        });
};


export const emitEmergencyUpdated = (io, emergency) => {
    const emergencyId = getId(emergency._id);
    const reporterId = getId(emergency.reportedBy);
    const officerId = getId(emergency.assignedOfficer);

    io.to(`emergency:${emergencyId}`)
        .to("emergency:admins")
        .to(`user:${reporterId}`)
        .to(`user:${officerId}`)
        .emit("emergency:updated", {
            emergency
        });
};
