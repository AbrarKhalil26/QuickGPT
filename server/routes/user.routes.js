import express from "express";
import * as UserC from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.js";

const userRouter = express.Router();
userRouter.post("/register", UserC.registerUser);
userRouter.post("/login", UserC.loginUser);
userRouter.get("/data", protect, UserC.getUser);
userRouter.get("/published-images", UserC.getPublishedImages);

export default userRouter;
