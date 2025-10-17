import express from "express";
import { authorizeRoles, authUser } from "../middleware/auth.js";
import { createAdmin, deleteUser, listAllUser, loginAdmin, updateUser } from "../controllers/adminController.js";
import { logActivity } from "../middleware/activityLogger.js";



const adminRouter = express.Router();

adminRouter.post("/create",authUser,authorizeRoles("superadmin"),logActivity("Create Admin"),createAdmin)
adminRouter.post("/login",logActivity("Login Admin"),loginAdmin);
adminRouter.get("/list",authUser,logActivity("List Data"),listAllUser)
adminRouter.put("/:id",authUser,logActivity("Update Admin"),updateUser)
adminRouter.delete("/:id",authUser,logActivity("Delete Admin"), deleteUser)

export default adminRouter;