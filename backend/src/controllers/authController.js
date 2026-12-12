
import {
    registerUser,
    loginUser,
    firebaseLoginUser,
    firebaseRegisterUser,
    createOfficer,
    getUserProfile
} from "../services/authService.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
    maxAge: 24 * 60 * 60 * 1000
};

const sendAuthResponse = (res, user, token, statusCode = 200) => {
    res.cookie("tm_token", token, cookieOptions);
    res.status(statusCode).json({success: true,message: "Authentication successful",
        user
    });
};

const register = async (req, res, next) => {
    try {
        const { user, token } = await registerUser(req.body);
        sendAuthResponse(res, user, token, 201);
    } catch (error) {
        next(error);
    }
};


const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const result = await loginUser(email, password);

        sendAuthResponse(res, result.user, result.token);
    } catch (error) {
        next(error);
    }
};
const firebaseLogin = async (req, res, next) => {
    try {
        const { idToken } = req.body;

        const result = await firebaseLoginUser(idToken);

        sendAuthResponse(res, result.user, result.token);
    } catch (error) {
        next(error);
    }
};
const firebaseRegister = async (req, res, next) => {
    try {
        const { idToken, name } = req.body;

        const result = await firebaseRegisterUser(idToken, name);

        sendAuthResponse(res, result.user, result.token, 201);
    } catch (error) {
        next(error);
    }
};

const createTrafficOfficer = async (req, res, next) => {
    try {
        const user = await createOfficer(req.body);

        res.status(201).json({
            success: true,
            message: "Traffic officer created successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const user = await getUserProfile(req.user._id);

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
};

const logout = (req, res) => {
    res.clearCookie("tm_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "none"
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

export {
    register,
    login,
    firebaseLogin,
    firebaseRegister,
    createTrafficOfficer,
    getMe,
    logout
};