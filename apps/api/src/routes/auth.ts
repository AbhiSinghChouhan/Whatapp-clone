import { Router } from "express";
import { signupHandler, loginHandler } from "../controllers/auth.controller";
import { validateSignup, validateLogin } from "../middleware/validation";

const router = Router();

router.post("/signup", validateSignup, signupHandler);
router.post("/login", validateLogin, loginHandler);

export default router;

