
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncidentStatus,
    assignOfficer,
    deleteIncident
} from "../controllers/incidentController.js";

const router = express.Router();

const createIncidentSchema = z.object({
    title: z.string().trim().min(5).max(120),
    description: z.string().trim().min(10).max(2000),

    incidentType: z.enum([
        "accident",
        "trafficJam",
        "roadBlockage",
        "signalFailure",
        "roadDamage",
        "other"
    ]),

    severity: z.enum(["low","medium","high","critical"]).optional(),
    location: z.object({
        address: z.string().trim().min(3),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180)
    }),
    imageUrl: z.string().url().nullable().optional()
}).strict();

const statusSchema = z.object({
    status: z.enum(["verified","inProgress","resolved","rejected"])
}).strict();

const assignOfficerSchema = z.object({
    officerId: z.string().regex(/^[0-9a-fA-F]{24}$/)
}).strict();

router.post(
    "/",
    protect,
    authorizeRoles("citizen", "trafficOfficer", "admin"),
    validate(createIncidentSchema),
    createIncident
);


router.get(
    "/",
    protect,
    authorizeRoles("citizen", "trafficOfficer", "admin"),
    getIncidents
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("trafficOfficer", "admin"),
    validate(statusSchema),
    updateIncidentStatus
);

router.patch(
    "/:id/assign",
    protect,
    authorizeRoles("admin"),
    validate(assignOfficerSchema),
    assignOfficer
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteIncident
);


router.get(
    "/:id",
    protect,
    authorizeRoles("citizen", "trafficOfficer", "admin"),
    getIncidentById
);

export default router;
