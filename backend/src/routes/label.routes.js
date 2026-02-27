import express from "express";
import { getLabels, createLabel, deleteLabel } from "../controllers/label.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(protect);

router.route("/").get(getLabels).post(createLabel);
router.delete("/:id", deleteLabel);

export default router;
