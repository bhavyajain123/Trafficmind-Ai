import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import aiUpload from "../middleware/aiUploadMiddleware.js";
import videoUpload from "../middleware/videoUploadMiddleware.js";
import {
    saveAdaptiveSignalHistory,
    getAdaptiveSignalHistory
} from "../controllers/adaptiveSignalHistoryController.js";
import {
    getAIHealth, detectVehicles, detectPedestrians, analyzeDensity,
    trackVehicles, processVideo, forecastTraffic, optimizeSignalTiming,
    startLiveTraffic, stopLiveTraffic, getLiveTrafficStatus,
    proxyLiveTrafficStream, analyzeAccident, analyzeEmergency
} from "../controllers/aiController.js";

const router = express.Router();


router.get("/health", protect, getAIHealth);
router.post("/detect", protect, aiUpload.single("file"), detectVehicles);
router.post("/detect/pedestrians", protect, aiUpload.single("file"), detectPedestrians);
router.post("/density", protect, analyzeDensity);
router.post("/tracking/update", protect, trackVehicles);
router.post("/video/process", protect, videoUpload.single("file"), processVideo);
router.post("/forecast", protect, forecastTraffic);
router.post("/signal/optimize", protect, optimizeSignalTiming);
router.post("/signal/history", protect, saveAdaptiveSignalHistory);
router.get("/signal/history", protect, getAdaptiveSignalHistory);
router.post("/video/live/start", protect, startLiveTraffic);
router.post("/video/live/stop", protect, stopLiveTraffic);
router.get("/video/live/status", protect, getLiveTrafficStatus);
router.get("/video/live/stream", protect, proxyLiveTrafficStream);
router.post("/accident-intelligence/analyze", protect, analyzeAccident);
router.post("/emergency-intelligence/analyze", protect, analyzeEmergency);

export default router;