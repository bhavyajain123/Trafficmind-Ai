
export const emitRoadClosureCreated = (io, roadClosure) => {
    if (!io || !roadClosure) return;

    io.emit("roadClosure:created", {
        success: true,
        message: "New road closure created",
        roadClosure
    });
};

export const emitRoadClosureUpdated = (io, roadClosure) => {
    if (!io || !roadClosure) return;

    io.emit("roadClosure:updated", {
        success: true,
        message: "Road closure updated",
        roadClosure
    });
};

export const emitRoadClosureDeleted = (io, roadClosure) => {
    if (!io || !roadClosure) return;

    io.emit("roadClosure:deleted", {
        success: true,
        message: "Road closure deleted",
        roadClosureId: roadClosure._id
    });
};
