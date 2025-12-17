import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { getChats, createOrGetChat, getChatMessages } from "../controllers/chat.controller";

const router = Router();

// All chat routes require authentication
router.use(authenticate);

router.get("/", getChats);
router.post("/", createOrGetChat);
router.get("/:chatId/messages", getChatMessages);

export default router;

