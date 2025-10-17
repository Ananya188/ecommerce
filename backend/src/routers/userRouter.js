import express from 'express';
import { logActivity } from '../middleware/activityLogger.js';
import { forgetPassword, loginUser, registerUser, resetPassword, verifyUser } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.post('/register',logActivity("REGISTER"),registerUser)
userRouter.get('/verify/:token',logActivity("EMAIL-VERIFICATION"),verifyUser)
userRouter.post("/login",logActivity("LOGIN"),loginUser);
userRouter.post("/forgetpassword",logActivity("FORGETPASSWORD"),forgetPassword)
userRouter.put("/resetpassword/:token",logActivity("RESETPASSWORD"),resetPassword);

export default userRouter;