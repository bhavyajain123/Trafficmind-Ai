
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../models/User.js";

const verify = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        const admin = await User.findOne({
            email,
            role: "admin"
        }).select("+password");

        console.log("Admin found:", Boolean(admin));
        console.log("Admin active:", admin?.isActive);

        if (!admin || !password) return;

        const matched = await bcrypt.compare(password, admin.password);

        console.log("ENV password matches DB hash:", matched);
    } catch (error) {
        console.error("Verification error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

verify();
