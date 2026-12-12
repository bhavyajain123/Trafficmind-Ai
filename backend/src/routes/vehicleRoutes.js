import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle
} from "../controllers/vehicleController.js";

const router = express.Router();

const createVehicleSchema = z.object({
    registrationNumber: z.string().trim().min(4).max(20),
    vehicleType: z.enum([
        "car",
        "bike",
        "bus",
        "truck",
        "auto",
        "ambulance",
        "other"
    ]),
    ownerName: z.string().trim().min(2),
    ownerPhone: z.string().optional(),
    brand: z.string().optional(),
    model: z.string().optional(),
    color: z.string().optional(),
    registrationState: z.string().optional()
});

const updateVehicleSchema = createVehicleSchema.partial();

const updateStatusSchema = z.object({
    isActive: z.boolean()
});


router.post(
    "/",
    protect,
    authorizeRoles("admin", "citizen"),
    validate(createVehicleSchema),
    createVehicle
);

router.get(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getVehicles
);


router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getVehicleById
);


router.patch(
    "/:id",
    protect,
    authorizeRoles("admin"),
    validate(updateVehicleSchema),
    updateVehicle
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin"),
    validate(updateStatusSchema),
    updateVehicleStatus
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteVehicle
);

export default router;