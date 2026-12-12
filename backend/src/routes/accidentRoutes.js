
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {createAccident,getAccidents,getAccidentById,updateAccidentInvestigation} from "../controllers/accidentController.js";

const router = express.Router();

const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ID"
);

const createAccidentSchema = z.object({
    incident: objectIdSchema,
    accidentType: z.enum(["collision","hitAndRun","pedestrian","vehicleOverturn","fire","other"]),
    vehiclesInvolved: z.number().int().min(1).optional(),
    injuries: z.number().int().min(0).optional(),
    fatalities: z.number().int().min(0).optional(),
    accidentDate: z.coerce.date().optional()
}).strict();

const investigationSchema = z.object({
    investigationStatus: z.enum([
        "pending",
        "investigating",
        "completed"
    ]).optional(),

    investigationNotes: z.string().trim().max(2000).optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one investigation field is required" }
);

router.post(
    "/",
    protect,
    validate(createAccidentSchema),
    createAccident
);


router.get("/", protect, getAccidents);

router.get("/:id", protect, getAccidentById);


router.patch(
    "/:id/investigation",
    protect,
    validate(investigationSchema),
    updateAccidentInvestigation
);

export default router;
