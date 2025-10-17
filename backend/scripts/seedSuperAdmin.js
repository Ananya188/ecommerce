import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { User } from "../src/models/userModel.js";
import connectDB from "../src/config/mongodb.js";


dotenv.config();

const seedSuperAdmin = async () => {
  try {
    await connectDB();

    const existingAdmin = await User.findOne({ role: "superadmin" });
    if (existingAdmin) {
      console.log("⚠️ SuperAdmin already exists:", existingAdmin.email);
      process.exit(0);
    }

    const superAdmin = await User.create({
      name: process.env.SUPERADMIN_NAME,
      email: process.env.SUPERADMIN_EMAIL,
      password: process.env.SUPERADMIN_PASSWORD,
      role: "superadmin",
      isVerified: true,
    });

    console.log("✅ SuperAdmin created successfully!");
    console.log("🧑 Email:", superAdmin.email);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating SuperAdmin:", error.message);
    process.exit(1);
  }
};

seedSuperAdmin();
