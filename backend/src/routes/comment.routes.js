import express from "express";
import { createComment, getComments, deleteComment } from "../controllers/comment.controller.js";
import protect from "../middleware/auth.middleware.js";
import { commentValidation } from "../utils/validators.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getComments).post(commentValidation, createComment);

router.delete("/:id", deleteComment);

export default router;
