
export const emitGreenCorridorCreated = (io, corridor) => {
    if (!io) return;
    io.emit("greenCorridor:created", corridor);
};
export const emitGreenCorridorUpdated = (io, corridor) => {
    if (!io) return;
    io.emit("greenCorridor:updated", corridor);
};
export const emitGreenCorridorDeleted = (io, corridorId) => {
    if (!io) return;
    io.emit("greenCorridor:deleted", {
        corridorId
    });
};
