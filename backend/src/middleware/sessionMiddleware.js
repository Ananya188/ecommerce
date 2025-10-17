// middlewares/sessionMiddleware.js
import { v4 as uuidv4 } from "uuid";

export const sessionMiddleware = (req, res, next) => {
  try {
    // 1️⃣ Check if user is logged in (req.user is set by authUser middleware)
    if (req.user?._id) {
      req.user = req.user._id;
      return next();
    }

    // 2️⃣ Check if sessionId is provided in body or headers
    let sessionId = req.body.sessionId || req.headers["x-session-id"];

    // 3️⃣ If no sessionId, generate a new UUID
    if (!sessionId) {
      sessionId = uuidv4();
      res.setHeader("X-Session-Id", sessionId); // Return to frontend/Postman
    }

    req.sessionId = sessionId; // attach to request
    next();
  } catch (error) {
    next(error);
  }
};
