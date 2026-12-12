export const registerTrafficSocket = (io, socket) => {
   
    socket.on("traffic:join", (junctionId) => {
        if (typeof junctionId !== "string" || !junctionId.trim()) {
            return socket.emit("socket:error", {
                message: "Valid junction ID is required"
            });
        }

        socket.join(`traffic:${junctionId}`);

        socket.emit("traffic:joined", {
            success: true,
            message: "Joined traffic room successfully",
            junctionId
        });
    });

    socket.on("traffic:leave", (junctionId) => {
        if (typeof junctionId !== "string" || !junctionId.trim()) {
            return;
        }

        socket.leave(`traffic:${junctionId}`);

        socket.emit("traffic:left", {
            success: true,
            junctionId
        });
    });


    socket.on("traffic:list:join", () => {
        socket.join("traffic:all");

        socket.emit("traffic:list:joined", {
            success: true,
            message: "Joined traffic list room"
        });
    });

    socket.on("traffic:list:leave", () => {
        socket.leave("traffic:all");

        socket.emit("traffic:list:left", {
            success: true
        });
    });
};

export const emitTrafficUpdate = (io, traffic) => {
    const junctionId = traffic?.junction?._id || traffic?.junction;

    if (!junctionId) return;

    io.to(`traffic:${junctionId}`).emit("traffic:updated", {
        traffic
    });
};

export const emitCongestionUpdate = (io, traffic) => {
    const junctionId = traffic?.junction?._id || traffic?.junction;

    if (!junctionId) return;

    io.to(`traffic:${junctionId}`).emit("traffic:congestionChanged", {
        junctionId,
        congestionLevel: traffic.congestionLevel,
        trafficDensity: traffic.trafficDensity,
        vehicleCount: traffic.vehicleCount
    });
};

export const emitTrafficCreated = (io, traffic) => {
    io.to("traffic:all").emit("traffic:created", {
        traffic
    });
};

export const emitTrafficDeleted = (io, traffic) => {
    const junctionId = traffic?.junction?._id || traffic?.junction;

    if (junctionId) {
        io.to(`traffic:${junctionId}`).emit("traffic:deleted", {
            trafficId: traffic._id,
            junctionId
        });
    }

    io.to("traffic:all").emit("traffic:deleted", {
        trafficId: traffic._id,
        junctionId
    });
};
