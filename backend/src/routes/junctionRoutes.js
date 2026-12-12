
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createJunction,
    getJunctions,
    getJunctionById,
    updateJunction,
    updateJunctionStatus,
    updateSignalStatus,
    updateJunctionActiveStatus,
    deleteJunction
} from "../controllers/junctionController.js";

const router = express.Router();


const locationSchema = z.object({
    address: z.string().trim().min(3),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
});

const createJunctionSchema = z.object({
    junctionId: z.string().trim().min(2),
    name: z.string().trim().min(3),
    description: z.string().optional(),
    location: locationSchema,
    roadsConnected: z.number().int().min(2).optional(),
    signalStatus: z.enum([
        "working",
        "faulty",
        "manual",
        "notInstalled"
    ]).optional(),
    status: z.enum([
        "active",
        "inactive",
        "maintenance"
    ]).optional(),
    isActive: z.boolean().optional(),
    installedAt: z.coerce.date().optional()
});

const updateJunctionSchema = z.object({
    junctionId: z.string().trim().min(2).optional(),
    name: z.string().trim().min(3).optional(),
    description: z.string().optional(),
    location: locationSchema.optional(),
    roadsConnected: z.number().int().min(2).optional(),
    installedAt: z.coerce.date().optional()
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required"
});

const statusSchema = z.object({
    status: z.enum(["active", "inactive", "maintenance"])
});

const signalStatusSchema = z.object({
    signalStatus: z.enum([
        "working",
        "faulty",
        "manual",
        "notInstalled"
    ])
});

const activeStatusSchema = z.object({
    isActive: z.boolean()
});


router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    validate(createJunctionSchema),
    createJunction
);


router.get("/", protect, getJunctions);


router.get("/:id", protect, getJunctionById);


router.patch(
    "/:id",
    protect,
    authorizeRoles("admin"),
    validate(updateJunctionSchema),
    updateJunction
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin"),
    validate(statusSchema),
    updateJunctionStatus
);


router.patch(
    "/:id/signal-status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(signalStatusSchema),
    updateSignalStatus
);


router.patch(
    "/:id/active",
    protect,
    authorizeRoles("admin"),
    validate(activeStatusSchema),
    updateJunctionActiveStatus
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteJunction
);

export default router;
