
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createSignal,
    getSignals,
    getSignalById,
    updateSignal,
    updateSignalStatus,
    updateSignalTiming,
    updateSignalActiveStatus,
    deleteSignal
} from "../controllers/signalController.js";

const router = express.Router();


const timingSchema = z.object({
    red: z.number().min(0).optional(),
    yellow: z.number().min(0).optional(),
    green: z.number().min(0).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one timing value is required" }
);

const createSignalSchema = z.object({
    signalId: z.string().trim().min(3).max(30),
    name: z.string().trim().min(2).max(100),
    junction: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid junction ID"),
    signalType: z.enum(["traffic", "pedestrian", "smart"]).optional(),
    status: z.enum(["working", "faulty", "maintenance"]).optional(),
    timing: z.object({
        red: z.number().min(0).optional(),
        yellow: z.number().min(0).optional(),
        green: z.number().min(0).optional()
    }).optional(),
    currentPhase: z.enum(["red", "yellow", "green"]).optional(),
    isActive: z.boolean().optional()
});

const updateSignalSchema = z.object({
    signalId: z.string().trim().min(3).max(30).optional(),
    name: z.string().trim().min(2).max(100).optional(),
    junction: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
    signalType: z.enum(["traffic", "pedestrian", "smart"]).optional(),
    currentPhase: z.enum(["red", "yellow", "green"]).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required" }
);

const statusSchema = z.object({
    status: z.enum(["working", "faulty", "maintenance"])
});

const updateTimingSchema = z.object({
    timing: timingSchema
});

const activeStatusSchema = z.object({
    isActive: z.boolean()
});
 
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    validate(createSignalSchema),
    createSignal
);

router.get(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer", "citizen"),
    getSignals
);

router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "trafficOfficer", "citizen"),
    getSignalById
);

router.patch(
    "/:id",
    protect,
    authorizeRoles("admin"),
    validate(updateSignalSchema),
    updateSignal
);

router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(statusSchema),
    updateSignalStatus
);

router.patch(
    "/:id/timing",
    protect,
    authorizeRoles("admin"),
    validate(updateTimingSchema),
    updateSignalTiming
);

router.patch(
    "/:id/active",
    protect,
    authorizeRoles("admin"),
    validate(activeStatusSchema),
    updateSignalActiveStatus
);

router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteSignal
);

export default router;
