
import {Router} from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {createGreenCorridorSchema,updateGreenCorridorStatusSchema} from "../validations/greenCorridorValidation.js";

import {
    createGreenCorridor,
    getGreenCorridors,
    getGreenCorridorById,
    updateGreenCorridorStatus,
    deleteGreenCorridor
} from "../controllers/greenCorridorController.js";

const router = Router();


router.use(protect);


router.post(
    "/",
    authorizeRoles("admin", "trafficOfficer"),
    validate(createGreenCorridorSchema),
    createGreenCorridor
);

router.get(
    "/",
    authorizeRoles("admin", "trafficOfficer"),
    getGreenCorridors
);


router.get(
    "/:id",
    authorizeRoles("admin", "trafficOfficer"),
    getGreenCorridorById
);


router.patch(
    "/:id/status",
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateGreenCorridorStatusSchema),
    updateGreenCorridorStatus
);


router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteGreenCorridor
);

export default router;
