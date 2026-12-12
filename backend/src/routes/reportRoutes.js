
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
    getReportOverviewController,
    getIncidentReportController,
    getTrafficReportController,
    getEmergencyReportController,
    getAccidentReportController
} from "../controllers/reportController.js";

const router = express.Router();


router.use(protect);
router.use(authorizeRoles("admin", "trafficOfficer"));

// Report endpoints
router.get("/overview", getReportOverviewController);
router.get("/incidents", getIncidentReportController);
router.get("/traffic", getTrafficReportController);
router.get("/emergencies", getEmergencyReportController);
router.get("/accidents", getAccidentReportController);

export default router;
