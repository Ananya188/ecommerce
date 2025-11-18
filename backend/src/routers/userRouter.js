import express from 'express';
import { logActivity } from '../middleware/activityLogger.js';
import { forgetPassword, getUserDetails, loginUser, registerUser } from '../controllers/userController.js';
import { authUser } from '../middleware/auth.js';
import { getPriceRespose } from '../controllers/testController.js';

const userRouter = express.Router();

userRouter.post('/register',logActivity("REGISTER"),registerUser)
userRouter.post("/login",logActivity("LOGIN"),loginUser);
userRouter.post("/forgetpassword",logActivity("FORGETPASSWORD"),forgetPassword)
userRouter.get("/me",authUser,getUserDetails)

userRouter.get("/test",getPriceRespose)

export default userRouter;