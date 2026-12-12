
import {Router} from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createTrafficSimulationSchema,
    updateTrafficSimulationStatusSchema
} from "../validations/trafficSimulationValidation.js";

import {
    createTrafficSimulation,
    runTrafficSimulation,
    getTrafficSimulations,
    getTrafficSimulationById,
    cancelTrafficSimulation
} from "../controllers/trafficSimulationController.js";

const router = Router();

router.use(protect);


router.post(
    "/",
    authorizeRoles("admin", "trafficOfficer"),
    validate(createTrafficSimulationSchema),
    createTrafficSimulation
);

router.get(
    "/",
    authorizeRoles("admin", "trafficOfficer"),
    getTrafficSimulations
);


router.get(
    "/:id",
    authorizeRoles("admin", "trafficOfficer"),
    getTrafficSimulationById
);


router.post(
    "/:id/run",
    authorizeRoles("admin", "trafficOfficer"),
    runTrafficSimulation
);


router.patch(
    "/:id/status",
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateTrafficSimulationStatusSchema),
    cancelTrafficSimulation
);

export default router;
