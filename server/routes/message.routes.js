import express from "express";
import * as messageC from "../controllers/message.controller.js";
import { protect } from "../middlewares/auth.js";

const messageRouter = express.Router();
messageRouter.post("/text", protect, messageC.textMessageController);
messageRouter.post("/image", protect, messageC.imageMessageController);

export default messageRouter;
