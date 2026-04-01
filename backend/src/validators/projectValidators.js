import { body } from "express-validator";

export const projectRules = [
  body("name").trim().isLength({ min: 3 }).withMessage("Project name required"),
];
