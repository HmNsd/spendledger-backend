import { Router } from "express";
import * as controller from "./auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
} from "./auth.validation.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

/* Public */
router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);

/* Protected */
router.post("/logout", authMiddleware, controller.logout);

export default router;
