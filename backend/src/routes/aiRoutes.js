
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
    getAIHealth,
    detectVehicles,
    detectPedestrians,
    analyzeDensity,
    trackVehicles,
    processVideo,
    forecastTraffic,
    optimizeSignalTiming,
    startLiveTraffic,
    stopLiveTraffic,
    getLiveTrafficStatus,
    proxyLiveTrafficStream,
    analyzeAccident,
    analyzeEmergency
} from "../controllers/aiController.js";

const router = express.Router();


router.get(
    "/health",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getAIHealth
);


router.post(
    "/detect",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    aiUpload.single("file"),
    detectVehicles
);

router.post(
    "/density",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    analyzeDensity
);
router.post(
    "/tracking/update",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    trackVehicles
);
router.post(
    "/video/process",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    videoUpload.single("file"),
    processVideo
);
router.post(
    "/forecast",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    forecastTraffic
);
router.post(
    "/signal/optimize",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    optimizeSignalTiming
);


router.post(
    "/signal/history",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    saveAdaptiveSignalHistory
);


router.get(
    "/signal/history",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getAdaptiveSignalHistory
);
router.post(
    "/video/live/start",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    startLiveTraffic
);

router.post(
    "/video/live/stop",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    stopLiveTraffic
);

router.get(
    "/video/live/status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getLiveTrafficStatus
);

router.get(
    "/video/live/stream",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    proxyLiveTrafficStream
);

router.post(
    "/accident-intelligence/analyze",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    analyzeAccident
);
router.post(
    "/emergency-intelligence/analyze",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    analyzeEmergency
);
router.post(
    "/detect/pedestrians",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    aiUpload.single("file"),
    detectPedestrians
);

export default router;
