
import { io } from "socket.io-client";

const cookie = process.env.TM_COOKIE;
const junctionId = "6b16900e288fb1871a15ec36";

if (!cookie) {
    console.error("TM_COOKIE is required");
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
    socket.emit("traffic:join", junctionId);
});

socket.on("traffic:joined", (data) => {
    console.log("Joined traffic room:", data);
});

socket.on("traffic:updated", (data) => {
    console.log("TRAFFIC UPDATED:", data);
});

socket.on("traffic:congestionChanged", (data) => {
    console.log("CONGESTION CHANGED:", data);
});

socket.on("socket:error", (error) => {
    console.error("Socket error:", error);
});

socket.on("connect_error", (error) => {
    console.error("Connection error:", error.message);
});
