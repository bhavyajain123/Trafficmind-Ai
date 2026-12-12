
import { Server } from "socket.io";
import { initializeSocket } from "../sockets/index.js";

const initializeSocketServer = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: true,
            credentials: true,
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
        },
        transports: ["websocket", "polling"]
    });

    initializeSocket(io);

    console.log("[Socket.IO] Server initialized successfully");

    return io;
};

export default initializeSocketServer;
