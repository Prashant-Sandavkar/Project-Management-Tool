import { body } from "express-validator";

export const registerValidation = [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),
];

export const loginValidation = [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
];

export const projectValidation = [
    body("name").trim().notEmpty().withMessage("Project name is required"),
];

export const taskValidation = [
    body("title").trim().notEmpty().withMessage("Task title is required"),
];

export const commentValidation = [
    body("content").trim().notEmpty().withMessage("Comment content is required"),
];

export const profileUpdateValidation = [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
    body("email").optional().isEmail().withMessage("Valid email is required"),
];

export const changePasswordValidation = [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword")
        .isLength({ min: 6 })
        .withMessage("New password must be at least 6 characters"),
];
