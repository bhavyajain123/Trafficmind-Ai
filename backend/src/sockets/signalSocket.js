
export const registerSignalSocket = (io, socket) => {
    socket.on("signal:join", (signalId) => {
        if (typeof signalId !== "string" || !signalId.trim()) {
            return socket.emit("socket:error", {
                message: "Valid signal ID is required"
            });
        }

        socket.join(`signal:${signalId}`);

        socket.emit("signal:joined", {
            success: true,
            message: "Joined signal room successfully",
            signalId
        });
    });

    socket.on("signal:leave", (signalId) => {
        if (typeof signalId !== "string" || !signalId.trim()) {
            return;
        }

        socket.leave(`signal:${signalId}`);

        socket.emit("signal:left", {
            success: true,
            signalId
        });
    });

 
    socket.on("signal:list:join", () => {
        socket.join("signals:all");

        socket.emit("signal:list:joined", {
            success: true,
            message: "Joined signals list room"
        });
    });

    socket.on("signal:list:leave", () => {
        socket.leave("signals:all");

        socket.emit("signal:list:left", {
            success: true
        });
    });

       
    socket.on("signal:adaptive:join", () => {
        if (
            socket.user.role !== "admin" &&
            socket.user.role !== "trafficOfficer"
        ) {
            return socket.emit("socket:error", {
                message: "Not authorized to join adaptive signal updates"
            });
        }

        socket.join("signals:adaptive");

        socket.emit("signal:adaptive:joined", {
            success: true,
            message: "Joined adaptive signal updates room"
        });
    });

  
    socket.on("signal:adaptive:leave", () => {
        socket.leave("signals:adaptive");

        socket.emit("signal:adaptive:left", {
            success: true
        });
    });
};

export const emitSignalUpdate = (io, signal) => {
    if (!signal?._id) return;

    io.to(`signal:${signal._id}`).emit("signal:updated", {
        signal
    });
};

export const emitSignalPhaseChange = (io, signal) => {
    if (!signal?._id) return;

    io.to(`signal:${signal._id}`).emit("signal:phaseChanged", {
        signalId: signal._id,
        currentPhase: signal.currentPhase
    });
};

export const emitSignalTimingUpdate = (io, signal) => {
    if (!signal?._id) return;

    io.to(`signal:${signal._id}`).emit("signal:timingUpdated", {
        signalId: signal._id,
        timing: signal.timing
    });
};

export const emitSignalCreated = (io, signal) => {
    io.to("signals:all").emit("signal:created", {
        signal
    });
};

export const emitSignalDeleted = (io, signal) => {
    io.to(`signal:${signal._id}`).emit("signal:deleted", {
        signalId: signal._id
    });

    io.to("signals:all").emit("signal:deleted", {
        signalId: signal._id
    });
};

export const emitAdaptiveSignalUpdate = (io, recommendation) => {
    if (!recommendation || !Array.isArray(recommendation.approaches)) {
        return;
    }

    io.to("signals:adaptive").emit("signal:adaptive:updated", {
        success: true,
        recommendation,
        updatedAt: new Date().toISOString()
    });
};
