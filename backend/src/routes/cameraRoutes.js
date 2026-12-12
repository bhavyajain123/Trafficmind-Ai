
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createCamera,
    getCameras,
    getCameraById,
    updateCamera,
    updateCameraStatus,
    updateCameraActiveStatus,
    deleteCamera
} from "../controllers/cameraController.js";

const router = express.Router();

const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ID"
);

const locationSchema = z.object({
    address: z.string().trim().min(3),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
}).strict();

const createCameraSchema = z.object({
    cameraId: z.string().trim().min(2).max(30),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(500).optional(),
    location: locationSchema,
    junction: objectIdSchema.nullable().optional(),
    streamUrl: z.string().trim().max(1000).optional(),
    status: z.enum(["online", "offline", "maintenance"]).optional(),
    isActive: z.boolean().optional(),
    installedAt: z.coerce.date().optional()
}).strict();

const updateCameraSchema = z.object({
    cameraId: z.string().trim().min(2).max(30).optional(),
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(500).optional(),
    location: locationSchema.optional(),
    junction: objectIdSchema.nullable().optional(),
    streamUrl: z.string().trim().max(1000).optional(),
    installedAt: z.coerce.date().optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required" }
);

const statusSchema = z.object({
    status: z.enum(["online", "offline", "maintenance"])
}).strict();

const activeStatusSchema = z.object({
    isActive: z.boolean()
}).strict();

router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    validate(createCameraSchema),
    createCamera
);

router.get("/", protect, getCameras);


router.get("/:id", protect, getCameraById);


router.patch(
    "/:id",
    protect,
    authorizeRoles("admin"),
    validate(updateCameraSchema),
    updateCamera
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(statusSchema),
    updateCameraStatus
);


router.patch(
    "/:id/active",
    protect,
    authorizeRoles("admin"),
    validate(activeStatusSchema),
    updateCameraActiveStatus
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteCamera
);

export default router;
