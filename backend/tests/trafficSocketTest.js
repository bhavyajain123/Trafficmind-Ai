
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
    withCredentials: true,
    transports: ["websocket"],
    auth: {
        token: process.env.TEST_TOKEN
    }
});

const events = [
    "traffic:joined",
    "traffic:created",
    "traffic:updated",
    "traffic:congestionChanged",
    "socket:error"
];

events.forEach((eventName) => {
    socket.on(eventName, (data) => {
        console.log(`\n[EVENT RECEIVED] ${eventName}`);
        console.log(JSON.stringify(data, null, 2));
    });
});

socket.on("connect", () => {
    console.log("[CONNECTED]", socket.id);

    socket.emit("traffic:list:join");
    socket.emit("traffic:join", "6b16900e288fb1871a15ec36");
});

socket.on("connect_error", (error) => {
    console.error("[CONNECTION ERROR]", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("[DISCONNECTED]", reason);
});
