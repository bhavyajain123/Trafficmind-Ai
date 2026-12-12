import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/database.js";
import User from "../models/User.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const resetAdminPassword= async()=> {
    try{
        await connectDB();

        const email= process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password= process.env.ADMIN_PASSWORD;

        if(!email || !password){
            throw new Error("Admin emial or admin password missing");
        }
        if(password.length<12){
            throw new Error("set a new pass of atleast 12 chars");
        }
       const admin = await User.findOne({
    role: "admin"
}).select("+password");

if (!admin) {
    throw new Error("Admin account not found");
}

admin.email = email;

        if(!admin){
            throw new Error("Admin account not found");
        }
        if(admin.role !== "admin"){
            throw new Error("the account is not admin");
        }

        admin.password= await bcrypt.hash(password,12);
        await admin.save();

        console.log("Admin password reset successful");
        console.log("Admin email:", email);

    }catch(error){
        console.error("password reset failed", error.message);
        process.exitCode=1;
    }finally{
        await mongoose.disconnect();
    }
};

resetAdminPassword();