import express from "express";
import { register, login, getMe, getUsers } from "../controllers/auth.controller.js";
import protect from "../middleware/auth.middleware.js";
import { registerValidation, loginValidation } from "../utils/validators.js";

const router = express.Router();

router.post("/register", registerValidation, register);
router.post("/login", loginValidation, login);
router.get("/me", protect, getMe);
router.get("/users", protect, getUsers);

export default router;
