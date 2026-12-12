
import "dotenv/config";

export const env = {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || "development",
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
   clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
aiServiceUrl: process.env.AI_SERVICE_URL || "http://127.0.0.1:8001"
};

if (!env.mongoUri) {
    throw new Error("MONGODB_URI is missing");
}

if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
}
