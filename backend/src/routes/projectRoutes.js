import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { projectRules } from "../validators/projectValidators.js";
import { listProjects, createProject } from "../controllers/projectController.js";

const router = Router();

router.get("/", protect, listProjects);
router.post("/", protect, requireRole("admin"), projectRules, validate, createProject);

export default router;
