
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    getAllUsers,
    getUserById,
    updateMyProfile,
    updateUserStatus
} from "../controllers/userController.js";

const router = express.Router();


const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(60).optional(),
    email: z.string().trim().email().max(254).optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required" }
);


const updateStatusSchema = z.object({
    isActive: z.boolean()
}).strict();


router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Profile fetched successfully",
        user: req.user
    });
});


router.patch(
    "/me",
    protect,
    validate(updateProfileSchema),
    updateMyProfile
);


router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllUsers
);


router.get(
    "/:id",
    protect,
    authorizeRoles("admin"),
    getUserById
);


router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin"),
    validate(updateStatusSchema),
    updateUserStatus
);

export default router;
