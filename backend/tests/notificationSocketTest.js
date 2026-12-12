
import {io} from "socket.io-client";

const socket = io("http://localhost:5000", {
    transports: ["websocket"],
    auth: {
        token: process.env.TEST_TOKEN
    }
});

socket.on("connect", () => {
    console.log("[CONNECTED]", socket.id);
    console.log("Waiting for notification:new event...");
});

socket.on("notification:new", (data) => {
    console.log("\n[EVENT RECEIVED] notification:new");
    console.log(JSON.stringify(data, null, 2));
});

socket.on("connect_error", (error) => {
    console.error("[CONNECTION ERROR]", error.message);
});
socket.on("notification:read", (data) => {
    console.log("\n[EVENT RECEIVED] notification:read");
    console.log(JSON.stringify(data, null, 2));
});

socket.on("notification:readAll", (data) => {
    console.log("\n[EVENT RECEIVED] notification:readAll");
    console.log(JSON.stringify(data, null, 2));
});

socket.on("notification:deleted", (data) => {
    console.log("\n[EVENT RECEIVED] notification:deleted");
    console.log(JSON.stringify(data, null, 2));
});
socket.on("disconnect", (reason) => {
    console.log("[DISCONNECTED]", reason);
});
