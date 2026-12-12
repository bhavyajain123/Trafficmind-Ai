import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createTrafficRecord,
    getTrafficRecords,
    getTrafficRecordById,
    deleteTrafficRecord
} from "../controllers/trafficController.js";

const router = express.Router();

const createTrafficSchema = z.object({
    junction: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid junction ID"),
    trafficDensity: z.enum(["low", "medium", "high"]),
    vehicleCount: z.coerce.number().min(0),
    averageSpeed: z.coerce.number().min(0),
    congestionLevel: z.enum(["low", "medium", "high"]),
    predictedTraffic: z.enum(["low", "medium", "high"]),
    predictionTime: z.coerce.date()
});


router.post(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(createTrafficSchema),
    createTrafficRecord
);
router.get("/", protect, getTrafficRecords);


router.get("/:id", protect, getTrafficRecordById);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteTrafficRecord
);

export default router;