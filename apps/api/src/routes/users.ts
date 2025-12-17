import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { getAllUsers, searchUsers } from "../controllers/user.controller";

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get("/", getAllUsers);
router.get("/search", searchUsers);

export default router;

