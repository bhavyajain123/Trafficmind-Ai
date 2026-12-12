
import http from "http";

import { startTrafficJob, runTrafficMonitoring } from "./jobs/trafficJob.js";
import app from "./app.js";
import connectDB from "./config/database.js";
import { env } from "./config/environment.js";
import initializeSocketServer from "./config/socket.js";
import { initializeFirebaseAdmin } from "./config/firebaseAdmin.js";


const startServer = async () => {
    try {

        initializeFirebaseAdmin();
        await connectDB();

        const server = http.createServer(app);

        const io = initializeSocketServer(server);

        app.set("io", io);

        server.listen(env.port, () => {
            console.log(`Server running on port ${env.port}`);
            console.log(`Environment: ${env.nodeEnv}`);
        });

        startTrafficJob();

        try {
            await runTrafficMonitoring();
        } catch (error) {
            console.error(
                "[Traffic Job] Initial monitoring failed:",
                error.message
            );
        }

    } catch (error) {
        console.error(
            "[Server] Startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
