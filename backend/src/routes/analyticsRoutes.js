
import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
    getAnalyticsOverviewController,
    getIncidentAnalyticsController,
    getTrafficAnalyticsController,
    getEmergencyAnalyticsController,
    getAccidentAnalyticsController,
    getJunctionAnalyticsController,
    getAnalyticsTrendsController
} from "../controllers/analyticsController.js";

const router = express.Router();


router.use(protect);
router.use(authorizeRoles("admin", "trafficOfficer"));


router.get("/overview", getAnalyticsOverviewController);
router.get("/incidents", getIncidentAnalyticsController);
router.get("/traffic", getTrafficAnalyticsController);
router.get("/emergencies", getEmergencyAnalyticsController);
router.get("/accidents", getAccidentAnalyticsController);
router.get("/junctions", getJunctionAnalyticsController);
router.get("/trends", getAnalyticsTrendsController);

export default router;
