import logger from "../config/logger.js"
import { User } from "../models/userModel.js";
import { generateToken } from "../utils/generateToken.js";



export const createAdmin = async (req, res) => {
    try {
        if (!req.user.hasRole("superadmin")) {
            logger.warn(`Unauthorized admin creation attempt by: ${req.user.email}`);
            return res.status(403).json({ message: "Only SuperAdmin can create admins" })
        }
        const { name, email,phone,password } = req.body;
        const existing = await User.findOne({ email })
        if (existing) return res.status(400).json({ message: "Admin already exists" });

        const admin = await User.create({ name, email,phone,password, role: "admin" });

        // Send verification email
        const verificationToken = admin.getVerificationToken();
        await admin.save();

        await sendTemplateEmail({
            to: admin.email,
            subject: "Admin Account Created",
            templateName: "verification.html",
            replacements: {
                name: admin.name,
                url: `${req.protocol}://${req.get("host")}/api/users/verify/${verificationToken}`,
            },
        });
        logger.info(`Admin created by superadmin: ${req.user.email} -> ${email}`);
        res.status(201).json({ success: true, message: "Admin created successfully" });
    } catch (error) {
        logger.error(`Create Admin Error: ${error.message}`);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({ errors: messages });
        }
        res.status(500).json({ message: error.message });
    }
}


// ADMIN LOGIN
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await User.findOne({ email, role: { $in: ["admin", "superadmin"] } }).select("+password");
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(admin);
    logger.info(`Admin logged in: ${email}`);
    res.status(200).json({ success: true, token });
  } catch (error) {
    logger.error(`Admin Login Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// 🧾 List all users
export const listAllUser = async (req, res) => {
  try {
    if (req.user.role !== "superadmin") {
      logger.warn(`Unauthorized access attempt by user ${req.user.email}`);
      return res.status(403).json({ message: "Access denied: Super Admins only." });
    }

    const { role, verified } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (verified) filter.isVerified = verified === "true";

    const users = await User.find(filter).select("-password -verificationToken -resetPasswordToken");

    logger.info(`Super Admin ${req.user.email} viewed ${users.length} users`);
    res.status(200).json({ success: true, totalUsers: users.length, users });
  } catch (error) {
    logger.error(`Error fetching users: ${error.message}`);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ✏️ Update user
export const updateUser = async (req, res) => {
  try {
    if (req.user.role !== "superadmin") {
      logger.warn(`Unauthorized update attempt by ${req.user.email}`);
      return res.status(403).json({ message: "Access denied: Super Admins only." });
    }

    const { id } = req.params;
    const updateFields = {};
    const allowedFields = ["name", "email", "phone", "role", "isVerified", "address"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateFields[field] = req.body[field];
    });

    const updatedUser = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      logger.warn(`User with ID ${id} not found for update`);
      return res.status(404).json({ message: "User not found" });
    }

    logger.info(`Super Admin ${req.user.email} updated user ${updatedUser.email}`);
    res.status(200).json({ success: true, message: "User updated successfully", user: updatedUser });
  } catch (error) {
    logger.error(`Error updating user: ${error.message}`);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 🗑️ Delete user
export const deleteUser = async (req, res) => {
  try {
    if (req.user.role !== "superadmin") {
      logger.warn(`Unauthorized delete attempt by ${req.user.email}`);
      return res.status(403).json({ message: "Access denied: Super Admins only." });
    }

    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      logger.warn(`User with ID ${id} not found for deletion`);
      return res.status(404).json({ message: "User not found" });
    }

    logger.info(`Super Admin ${req.user.email} deleted user ${user.email}`);
    res.status(200).json({ success: true, message: `User '${user.name}' deleted successfully.` });
  } catch (error) {
    logger.error(`Error deleting user: ${error.message}`);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
