import express from "express";
import * as chatC from "../controllers/chat.controller.js";
import { protect } from "../middlewares/auth.js";

const chatRouter = express.Router();
chatRouter.post("/create", protect, chatC.createChat);
chatRouter.get("/data", protect, chatC.getChats);
chatRouter.post("/delete", protect, chatC.deleteChats);

export default chatRouter;
