
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createPredictionController,
    getPredictionsController,
    getPredictionByIdController,
    getJunctionPredictionsController,
    updatePredictionController,
    deletePredictionController
} from "../controllers/predictionController.js";

const router = express.Router();

const createPredictionSchema = z.object({
    junction: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid junction ID"),
    vehicleCount: z.coerce.number().min(0),
    averageSpeed: z.coerce.number().min(0),
    trafficDensity: z.enum(["low", "medium", "high"]),
    congestionLevel: z.enum(["low", "medium", "high"]),
    predictedTraffic: z.enum(["low", "medium", "high"]),
    predictionTime: z.coerce.date().optional(),
    modelVersion: z.string().optional(),
    source: z.enum(["ml", "manual"]).optional(),
    remarks: z.string().max(500).optional()
});

const updatePredictionSchema = createPredictionSchema.partial();


router.post(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    validate(createPredictionSchema),
    createPredictionController
);

router.get(
    "/",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getPredictionsController
);


router.get(
    "/junction/:junctionId",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getJunctionPredictionsController
);


router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "trafficOfficer"),
    getPredictionByIdController
);


router.patch(
    "/:id",
    protect,
    authorizeRoles("admin"),
    validate(updatePredictionSchema),
    updatePredictionController
);


router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deletePredictionController
);

export default router;
