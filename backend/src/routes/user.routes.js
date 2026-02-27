import express from "express";
import {
    getProfile,
    updateProfile,
    changePassword,
    deleteAccount,
} from "../controllers/user.controller.js";
import protect from "../middleware/auth.middleware.js";
import {
    profileUpdateValidation,
    changePasswordValidation,
} from "../utils/validators.js";

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.route("/me")
    .get(getProfile)
    .put(profileUpdateValidation, updateProfile)
    .delete(deleteAccount);

router.put("/change-password", changePasswordValidation, changePassword);

export default router;
