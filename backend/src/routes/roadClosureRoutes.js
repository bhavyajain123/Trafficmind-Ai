
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createRoadClosureSchema,
    updateRoadClosureSchema,
    updateRoadClosureStatusSchema,
    getRoadClosuresQuerySchema
} from "../validations/roadClosureValidation.js";

import {
    createRoadClosure,
    getRoadClosures,
    getActiveRoadClosures,
    getRoadClosureById,
    updateRoadClosure,
    updateRoadClosureStatus,
    deleteRoadClosure
} from "../controllers/roadClosureController.js";

const router = express.Router();

router.post(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(createRoadClosureSchema),
    createRoadClosure
);


router.get(
    "/",
    protect,
    validate(getRoadClosuresQuerySchema, "query"),
    getRoadClosures
);


router.get(
    "/active",
    protect,
    getActiveRoadClosures
);

router.get(
    "/:id",
    protect,
    getRoadClosureById
);


router.patch(
    "/:id",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateRoadClosureSchema),
    updateRoadClosure
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateRoadClosureStatusSchema),
    updateRoadClosureStatus
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteRoadClosure
);

export default router;
