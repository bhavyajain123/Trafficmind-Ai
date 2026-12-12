
import { io } from "socket.io-client";

const cookie = process.env.TM_COOKIE;
const signalId = process.env.SIGNAL_ID;

if (!cookie || !signalId) {
    console.error("TM_COOKIE and SIGNAL_ID are required");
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

    socket.emit("signal:join", signalId);
});

socket.on("signal:joined", (data) => {
    console.log("Joined signal room:", data);
});

socket.on("signal:updated", (data) => {
    console.log("SIGNAL UPDATED:", data);
});

socket.on("signal:phaseChanged", (data) => {
    console.log("SIGNAL PHASE CHANGED:", data);
});

socket.on("signal:timingUpdated", (data) => {
    console.log("SIGNAL TIMING UPDATED:", data);
});

socket.on("socket:error", (error) => {
    console.error("Socket error:", error);
});

socket.on("connect_error", (error) => {
    console.error("Connection error:", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("Disconnected:", reason);
});
