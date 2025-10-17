import logger from "../config/logger.js";

export const logActivity = (action) => (req, res, next) => {
  try {
    const userId = req.user?.id || "Guest";

    const logData = {
      userId,
      action,
      route: `${req.method} ${req.originalUrl}`,
      ip: req.ip,
      timestamp: new Date().toISOString(),
      query: req.queryInfo || null, // log query filters/pagination
      body: ["POST", "PUT", "PATCH"].includes(req.method) ? req.body : null, // log request body for changes
    };

    logger.info(logData);
    next();
  } catch (error) {
    console.error("LoggerActivity Error:", error);
    next(); // don’t block request if logging fails
  }
};
