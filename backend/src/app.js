
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import {env} from "./config/environment.js";
import authRoutes from "./routes/authRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import accidentRoutes from "./routes/accidentRoutes.js";
import cameraRoutes from "./routes/cameraRoutes.js";
import junctionRoutes from "./routes/junctionRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import trafficRoutes from "./routes/trafficRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import signalRoutes from "./routes/signalRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import roadClosureRoutes from "./routes/roadClosureRoutes.js";
import routeOptimizationRoutes from "./routes/routeOptimizationRoutes.js";
import greenCorridorRoutes from "./routes/greenCorridorRoutes.js";
import trafficSimulationRoutes from "./routes/trafficSimulationRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";


const app = express();

app.use(helmet());

const allowedOrigins = [
    env.clientUrl,
    "https://frontendtrafficai.vercel.app"
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        if (
            env.nodeEnv !== "production" &&
            /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
        ) {
            return callback(null, true);
        }

        return callback(
            new Error(`CORS blocked origin: ${origin}`)
        );
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/incidents", incidentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/accidents", accidentRoutes);
app.use("/api/cameras", cameraRoutes);
app.use("/api/junctions", junctionRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/traffic", trafficRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/signals", signalRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/road-closures", roadClosureRoutes);
app.use("/api/routes", routeOptimizationRoutes);
app.use("/api/green-corridors", greenCorridorRoutes);
app.use("/api/simulations", trafficSimulationRoutes);
app.use("/api/ai", aiRoutes);



app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TrafficMind AI Backend is running"
    });
});

app.use("/api/auth", authRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

app.use(errorMiddleware);

export default app;
