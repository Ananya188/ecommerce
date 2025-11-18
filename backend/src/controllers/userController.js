import crypto from 'crypto';
import logger from "../config/logger.js";
import { User } from "../models/userModel.js";
import { sendTemplateEmail } from "../utils/sendMail.js";
import { generateToken } from '../utils/generateToken.js';

// Register User
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await User.create({ name, email, password });

        logger.info(`User registered: ${user.email}`);
        const token = generateToken(user);

        res.status(201).json({ 
            success: true, 
            message: "User registered successfully.", 
            token 
        });
    } catch (error) {
        logger.error(`Register User Error: ${error.message}`);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({ success: false, errors: messages });
        }
        if (error.code === 11000) return res.status(400).json({ success: false, message: "Email already exists" });
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Forget Password
export const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email })
        if (!user) return res.status(404).json({ message: "User not found" })

        const resetToken = user.getResetPasswordToken()
        await user.save();

        await sendTemplateEmail({
            to: user.email,
            subject: "Reset Your Password",
            templateName: "resetPassword.html",
            replacements: {
                name: user.name,
                url: `${req.protocol}://${req.get("host")}/api/users/resetpassword/${resetToken}`,
            },
        });

        logger.info(`Password reset email sent to: ${user.email}`);
        res.status(200).json({ success: true, message: "Reset link sent to email" });
    } catch (error) {
        logger.error(`Forgot Password Error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
}


// Login User
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select("+password");

        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = generateToken(user);
        logger.info(`User logged in: ${user.email}`);

        res.status(200).json({ success: true, token });
    } catch (error) {
        logger.error(`Login User Error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

// Update Profile
export const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user._id; // from JWT middleware
        const { name, phone, address } = req.body;

        const updates = {
            ...(name && { name }),
            ...(phone && { phone }),
            ...(address && { address }),
        };

        const updatedUser = await User.findByIdAndUpdate(userId, updates, {
            new: true,
            runValidators: true,
        }).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        logger.info(`User profile updated: ${updatedUser.email}`);
        res.status(200).json({ success: true, user: updatedUser });
    } catch (error) {
        logger.error(`Update User Profile Error: ${error.message}`);
        res.status(500).json({ success: false, message: "Failed to update profile" });
    }
};

// ✅ Get User Details (New Functionality)
export const getUserDetails = async (req, res) => {
    try {
        const userId = req.user._id; // from JWT middleware

        const user = await User.findById(userId).select("-password  -verificationToken");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        logger.info(`Fetched user details: ${user.email}`);
        res.status(200).json({ success: true, user });
        
    } catch (error) {
        logger.error(`Get User Details Error: ${error.message}`);
        res.status(500).json({ success: false, message: "Failed to fetch user details" });
    }
};