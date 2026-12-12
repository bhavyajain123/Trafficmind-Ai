import mongoose from "mongoose";
import "dotenv/config";
import bcrypt from "bcryptjs";

import connectDB from "../config/database.js";
import User from "../models/User.js";

const createAdmin = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL?.toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        const name = process.env.ADMIN_NAME || "TrafficMind Admin";

        if (!email || !password || password.length < 12) {
            throw new Error(
                "Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters)"
            );
        }

        const existingAdmin = await User.findOne({ email });

if (existingAdmin) {
    if (existingAdmin.role !== "admin") {
        throw new Error("Email is already used by another role");
    }

    existingAdmin.password = await bcrypt.hash(password, 12);
    await existingAdmin.save();

    console.log("Existing admin password reset successfully");
    return;
}

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}
};

createAdmin();
