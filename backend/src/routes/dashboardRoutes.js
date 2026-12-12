import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {getAdminDashboard,getOfficerDashboard,getCitizenDashboard} from "../controllers/dashboardController.js";

const router = express.Router();

router.get(
    "/admin",
    protect,
    authorizeRoles("admin"),
    getAdminDashboard
);

router.get(
    "/officer",
    protect,
    authorizeRoles("trafficOfficer"),
    getOfficerDashboard
);

router.get(
    "/citizen",
    protect,
    authorizeRoles("citizen"),
    getCitizenDashboard
);

export default router;