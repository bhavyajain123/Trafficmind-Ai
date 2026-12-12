
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { getFirebaseAuth } from "../config/firebaseAdmin.js";
import { randomBytes } from "crypto";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const registerUser = async (userData) => {
    const { name, password } = userData;
    const email = userData.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw createError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "citizen"
    });

    const token = generateToken(user._id);

    return { user, token };
};

const loginUser = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        email: normalizedEmail
    }).select("+password");

    if (!user) {
        throw createError("Invalid email or password", 401);
    }

    if (!user.isActive) {
        throw createError("Your account is inactive", 403);
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw createError("Invalid email or password", 401);
    }

    const token = generateToken(user._id);

    return { user, token };
};

const createOfficer = async (userData) => {
    const { name, password } = userData;
    const email = userData.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw createError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "trafficOfficer"
    });

    return user;
};

const getUserProfile = async (userId) => {
    const user = await User.findById(userId);

    if (!user || !user.isActive) {
        throw createError("User not found or inactive", 404);
    }

    return user;
};
const firebaseLoginUser = async (idToken) => {
    if (!idToken || typeof idToken !== "string") {
        throw createError("Firebase ID token is required", 400);
    }

    let decodedToken;

    try {
        decodedToken = await getFirebaseAuth().verifyIdToken(idToken);
    } catch (error) {
        throw createError("Invalid or expired Firebase token", 401);
    }

    const email = decodedToken.email?.trim().toLowerCase();

    if (!email) {
        throw createError("Firebase account does not have an email", 401);
    }

    


    const user = await User.findOne({ email });

    if (!user) {
        throw createError(
            "No TrafficMind account found for this email. Contact an administrator.",
            404
        );
    }

    if (!user.isActive) {
        throw createError("Your account is inactive", 403);
    }

    const token = generateToken(user._id);

    return { user, token };
};
const firebaseRegisterUser = async (idToken, name) => {
    if (!idToken || typeof idToken !== "string") {
        throw createError("Firebase ID token is required", 400);
    }

    let decodedToken;

    try {
        decodedToken = await getFirebaseAuth().verifyIdToken(idToken);
    } catch {
        throw createError("Invalid or expired Firebase token", 401);
    }

    const email = decodedToken.email?.trim().toLowerCase();
    const firebaseUid = decodedToken.uid;

    if (!email || !firebaseUid) {
        throw createError("Valid Firebase email is required", 400);
    }

    if (!name || typeof name !== "string" || name.trim().length < 2) {
        throw createError("Valid name is required", 400);
    }

    const existingUser = await User.findOne({
        $or: [{ email }, { firebaseUid }]
    });

    if (existingUser) {
        throw createError(
            "An account already exists with this email. Please sign in.",
            409
        );
    }

    const randomPassword = randomBytes(32).toString("hex");
    const hashedPassword = await bcrypt.hash(randomPassword, 12);

    const user = await User.create({
        name: name.trim(),
        email,
        password: hashedPassword,
        firebaseUid,
        role: "citizen"
    });

    const token = generateToken(user._id);

    return { user, token };
};

export {
    registerUser,
    loginUser,
    firebaseLoginUser,
    firebaseRegisterUser,
    createOfficer,
    getUserProfile
};