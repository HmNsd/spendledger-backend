import { Router } from "express";
import * as controller from "./auth.controller";
import { validate } from "../middleware/validate.middleware";
import {
  registerSchema,
  loginSchema,
} from "../validations/auth.validation";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

/* Public */
router.post("/signup", validate(registerSchema), controller.signup);
router.post("/signin", validate(loginSchema), controller.signin);
router.post("/refresh", controller.refresh);
router.post("/forgot-password", controller.requestPasswordReset);
router.post("/reset-password", controller.resetUserPassword);

/* Protected */
router.post("/logout", authMiddleware, controller.signout);

export default router;
