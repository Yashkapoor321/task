import express from "express";
import { signup, login } from "../controllers/authController.js";
import { validateBody } from "../middleware/validator.js";
import { signupSchema, loginSchema } from "../validation/authValidation.js";

const router = express.Router();

router.post("/signup", validateBody(signupSchema), signup);
router.post("/login", validateBody(loginSchema), login);

export default router;
