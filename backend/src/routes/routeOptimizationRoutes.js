
import {Router} from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {optimizeRouteSchema} from "../validations/routeOptimizationValidation.js";
import {optimizeRoute} from "../controllers/routeOptimizationController.js";

const router = Router();

router.post(
    "/optimize",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(optimizeRouteSchema),
    optimizeRoute
);

export default router;
