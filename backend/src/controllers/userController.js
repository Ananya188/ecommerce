import crypto from 'crypto';
import logger from "../config/logger.js";
import { User } from "../models/userModel.js";
import { sendTemplateEmail } from "../utils/sendMail.js";
import { generateToken } from '../utils/generateToken.js';

// Register User
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await User.create({ name, email, password })
        const verificationToken = user.getVerificationToken();
        await user.save();

        await sendTemplateEmail({
            to: user.email,
            subject: "Verify your account",
            templateName: "verification.html",
            replacements: {
                name: user.name,
                url: `${req.protocol}://&{req.get("host")}/api/users/verify/${verificationToken}`
            }
        });
        logger.info(`User registered:${user.email}`)
        res.status(201).json({ success: true, message: "User registered. Please verify your email." , verificationToken})
    } catch (error) {
        logger.error(`Register User Error: ${error.message}`)
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({ success: false, errors: messages })
        }
        if (error.code === 11000) return res.status(400).json({ success: false, message: "Email already exists" })
        res.status(500).json({ success: false, message: "Server error" })
    }
}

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

// Verify Email
export const verifyUser = async (req, res) => {
    try {
        const { token } = req.params;
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({ verificationToken: hashedToken });
        if (!user) return res.status(400).json({ success: false, message: "Invalid or expired token" });

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        logger.info(`User verified: ${user.email}`);
        res.status(200).json({ success: true, message: "Email verified successfully" });
    } catch (error) {
        logger.error(`Verify User Error: ${error.message}`);
        res.status(500).json({ success: false, message: error.message });
    }
}

// Reset Password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) return res.status(400).json({ message: "Invalid or expired token" });

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        logger.info(`Password reset successful: ${user.email}`);
        res.status(200).json({ success: true, message: "Password reset successful" });
    } catch (error) {
        logger.error(`Reset Password Error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
}

// Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.isVerified) return res.status(403).json({ message: "Email not verified" });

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