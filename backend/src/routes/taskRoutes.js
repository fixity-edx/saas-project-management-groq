import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { taskRules, statusRules, assignRules } from "../validators/taskValidators.js";
import { listTasks, createTask, updateStatus, assignTask, aiSummarize } from "../controllers/taskController.js";

const router = Router();

router.get("/", protect, listTasks);
router.post("/", protect, requireRole("admin"), taskRules, validate, createTask);
router.put("/:id/assign", protect, requireRole("admin"), assignRules, validate, assignTask);
router.put("/:id/status", protect, statusRules, validate, updateStatus);
router.post("/:id/ai-summarize", protect, requireRole("admin"), aiSummarize);

export default router;
