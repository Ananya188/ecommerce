
import logger from "../config/logger.js"
import { sendErrorEmail } from "../utils/sendMail.js";

export const errorHandle = async (err, req, res, next) => {
    const userId = req.user?.id || "Guest";

    const logEntry = {
        userId,
        route: `${req.method} ${req.originalUrl}`,
        error: err.message,
        stack: err.stack,
        timestamp: new Date().toISOString(),
    };

    logger.error(logEntry);

    try {
        await sendErrorEmail(
            `Critical Error in E-Commerce App`,
            JSON.stringify(logEntry, null, 2)
        )
    } catch (error) {
        console.error("Error sending alert email:", error.message)
    }

    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    res.status(statusCode).json({
        success: false,
        message: err.message,
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });

}