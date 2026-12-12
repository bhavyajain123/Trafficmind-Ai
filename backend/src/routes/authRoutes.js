
import express from "express";
import {z} from "zod";

import {
    register,
    login,
    firebaseLogin,
    firebaseRegister,
    createTrafficOfficer,
    getMe,
    logout
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

const router = express.Router();

const registerSchema = z.object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(72)
});

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72)
});
const firebaseLoginSchema = z.object({
    idToken: z.string().min(1, "Firebase ID token is required")
});
const firebaseRegisterSchema = z.object({
    idToken: z.string().min(1, "Firebase ID token is required"),
    name: z.string().trim().min(2).max(60)
});

const officerSchema = z.object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(72)
});

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post(
    "/firebase-login",
    validate(firebaseLoginSchema),
    firebaseLogin
);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);

router.post(
    "/create-officer",
    protect,
    authorizeRoles("admin"),
    validate(officerSchema),
    createTrafficOfficer
);
router.post(
    "/firebase-register",
    validate(firebaseRegisterSchema),
    firebaseRegister
);

export default router;
