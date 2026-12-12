
import { io } from "socket.io-client";

const cookie = process.env.TM_COOKIE;
const emergencyId = "6b17b18a63a5e4b91f13740b";

if (!cookie) {
    console.error("TM_COOKIE is missing");
    process.exit(1);
}

const socket = io("http://localhost:5000", {
    extraHeaders: {
        Cookie: cookie
    },
    transports: ["websocket"]
});

socket.on("connect", () => {
    console.log("Connected:", socket.id);

    // Join the specific emergency room
    socket.emit("emergency:join", emergencyId);
});

socket.on("emergency:joined", (data) => {
    console.log("EMERGENCY ROOM JOINED:", data);
});

socket.on("emergency:created", (data) => {
    console.log("EMERGENCY CREATED:", data);
});

socket.on("emergency:assigned", (data) => {
    console.log("EMERGENCY ASSIGNED:", data);
});

socket.on("emergency:statusChanged", (data) => {
    console.log("EMERGENCY STATUS CHANGED:", data);
});

socket.on("emergency:updated", (data) => {
    console.log("EMERGENCY UPDATED:", data);
});

socket.on("socket:error", (error) => {
    console.log("SOCKET ERROR:", error);
});

socket.on("connect_error", (error) => {
    console.log("CONNECTION ERROR:", error.message);
});
