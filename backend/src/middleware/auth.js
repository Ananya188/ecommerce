import jwt from "jsonwebtoken";
import { User }  from "../models/userModel.js";
import logger from "../config/logger.js";


export const authUser = async (req, res, next) => {
  let token;
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Extract token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("Decoded:", decoded);

      // Find user by decoded id
      const user = await User.findById(decoded.id).select("-password");
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      // Attach user to request object
      req.user = user;
      return next();
    }

    return res.status(401).json({ message: "No token, authorization denied" });
  } catch (error) {
    logger.error(`Auth Error: ${error.message}`);
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
};


// 🔹 Middleware factory for role-based access
export const authorizeRoles = (...roles) => (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ message: "User not found" });

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }

    return next();
  } catch (error) {
    logger.error(`RBAC Error: ${error.message}`);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
