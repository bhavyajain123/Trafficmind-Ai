
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createEmergency,
    getEmergencies,
    getEmergencyById,
    assignEmergency,
    updateEmergencyStatus,
    updateEmergencyNotes
} from "../controllers/emergencyController.js";

const router = express.Router();

const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ID"
);

const locationSchema = z.object({
    address: z.string().trim().min(3),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
});

const createEmergencySchema = z.object({
    emergencyId: z.string().trim().min(2),
    emergencyType: z.enum([
        "medical",
        "fire",
        "accident",
        "crime",
        "traffic",
        "other"
    ]),
    title: z.string().trim().min(3),
    description: z.string().trim().min(5),
    priority: z.enum([
        "low",
        "medium",
        "high",
        "critical"
    ]).optional(),
    location: locationSchema,
    relatedIncident: objectIdSchema.optional()
});

const assignEmergencySchema = z.object({
    officerId: objectIdSchema
});

const updateEmergencyStatusSchema = z.object({
    status: z.enum([
        "acknowledged",
        "dispatched",
        "onScene",
        "resolved",
        "cancelled"
    ])
});

const updateEmergencyNotesSchema = z.object({
    responseNotes: z.string().trim().min(1).max(2000)
});

router.post(
    "/",
    protect,
    validate(createEmergencySchema),
    createEmergency
);


router.get(
    "/",
    protect,
    getEmergencies
);


router.get(
    "/:id",
    protect,
    getEmergencyById
);

router.patch(
    "/:id/assign",
    protect,
    authorizeRoles("admin"),
    validate(assignEmergencySchema),
    assignEmergency
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateEmergencyStatusSchema),
    updateEmergencyStatus
);


router.patch(
    "/:id/notes",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(updateEmergencyNotesSchema),
    updateEmergencyNotes
);

export default router;
