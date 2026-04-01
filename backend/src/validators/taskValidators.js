import { body } from "express-validator";

export const taskRules = [
  body("title").trim().isLength({ min: 3 }).withMessage("Task title required"),
  body("projectId").isMongoId().withMessage("Valid projectId required"),
  body("keywords").optional().trim(),
  body("assignedEmail").optional().isEmail().withMessage("Assigned email invalid"),
];

export const statusRules = [
  body("status").isIn(["pending","in_progress","completed"]).withMessage("Invalid status"),
];

export const assignRules = [
  body("assignedEmail").isEmail().withMessage("Valid email required"),
];
