
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {env} from "../config/environment.js";

import {registerSignalSocket} from "./signalSocket.js";
import {registerTrafficSocket} from "./trafficSocket.js";
import {registerEmergencySocket} from "./emergencySocket.js";

const getToken = (socket) => {
    const authToken = socket.handshake.auth?.token;
    const authHeader = socket.handshake.headers.authorization;

    const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    const cookieHeader = socket.handshake.headers.cookie || "";

    const cookieToken = cookieHeader
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("tm_token="))
        ?.substring("tm_token=".length);

    return authToken || bearerToken || cookieToken || null;
};

export const initializeSocket = (io) => {
  
    io.use(async (socket, next) => {
        try {
            const token = getToken(socket);

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                decodeURIComponent(token),
                env.jwtSecret
            );

            const user = await User.findById(decoded.id).select("-password");

            if (!user || !user.isActive) {
                return next(new Error("Invalid or inactive account"));
            }

            socket.user = user;

            next();
        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });


    io.on("connection", (socket) => {
        console.log(
            `Socket connected: ${socket.id} | User: ${socket.user._id}`
        );


        socket.join(`user:${socket.user._id}`);

      
  if (socket.user.role === "admin") {
    socket.join("emergency:admins");
}

if (socket.user.role === "trafficOfficer") {
    socket.join("emergency:officers");
}

       
        registerSignalSocket(io, socket);
        registerTrafficSocket(io, socket);
        registerEmergencySocket(io, socket);

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
        });
    });

    console.log("Socket.IO initialized successfully");
};
