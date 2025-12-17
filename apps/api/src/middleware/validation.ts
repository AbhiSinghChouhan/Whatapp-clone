import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { errorHandler } from "./errorHandler";

export const signupSchema = z.object({
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 characters")
    .max(15, "Phone number cannot exceed 15 characters")
    .trim(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().trim().max(100, "Name cannot exceed 100 characters").optional(),
});

export const loginSchema = z.object({
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 characters")
    .max(15, "Phone number cannot exceed 15 characters")
    .trim(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const validateSignup = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    signupSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const validationError = error as z.ZodError;
      const details = validationError.errors.reduce(
        (acc, curr) => {
          acc[curr.path.join(".")] = curr.message;
          return acc;
        },
        {} as Record<string, string>
      );

      const appError = new Error("Validation error") as Parameters<
        typeof errorHandler
      >[0] & { statusCode: number; code: string; details: Record<string, string> };
      appError.statusCode = 400;
      appError.code = "VALIDATION_ERROR";
      appError.details = details;

      errorHandler(appError, req, res, next);
    } else {
      next(error);
    }
  }
};

export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    loginSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const validationError = error as z.ZodError;
      const details = validationError.errors.reduce(
        (acc, curr) => {
          acc[curr.path.join(".")] = curr.message;
          return acc;
        },
        {} as Record<string, string>
      );

      const appError = new Error("Validation error") as Parameters<
        typeof errorHandler
      >[0] & { statusCode: number; code: string; details: Record<string, string> };
      appError.statusCode = 400;
      appError.code = "VALIDATION_ERROR";
      appError.details = details;

      errorHandler(appError, req, res, next);
    } else {
      next(error);
    }
  }
};

