import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { ApiError } from "../types";
import { env } from "../config/env";

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: Record<string, unknown>;
}

export const errorHandler = (
  err: AppError | ZodError | Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let error: ApiError = {
    message: "Internal server error",
    code: "INTERNAL_ERROR",
  };

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400;
    error = {
      message: "Validation error",
      code: "VALIDATION_ERROR",
      details: err.errors.reduce(
        (acc, curr) => {
          acc[curr.path.join(".")] = curr.message;
          return acc;
        },
        {} as Record<string, string>
      ),
    };
  }
  // Handle Mongoose errors
  else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    error = {
      message: "Validation error",
      code: "MONGOOSE_VALIDATION_ERROR",
      details: Object.keys(err.errors).reduce(
        (acc, key) => {
          acc[key] = err.errors[key].message;
          return acc;
        },
        {} as Record<string, string>
      ),
    };
  }
  // Handle Mongoose cast errors
  else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    const castError = err as mongoose.Error.CastError;
    error = {
      message: `Invalid ${castError.kind}: ${castError.value}`,
      code: "CAST_ERROR",
    };
  }
  // Handle custom application errors
  else if ("statusCode" in err && typeof err.statusCode === "number") {
    statusCode = err.statusCode;
    error = {
      message: err.message,
      code: err.code || "APPLICATION_ERROR",
      details: err.details,
    };
  }
  // Handle known error types
  else if (err instanceof Error) {
    error = {
      message: env.NODE_ENV === "production" ? "Internal server error" : err.message,
      code: "ERROR",
    };
  }

  // Log error details
  console.error("Error:", {
    message: err instanceof Error ? err.message : "Unknown error",
    stack: env.NODE_ENV === "development" ? (err instanceof Error ? err.stack : undefined) : undefined,
    statusCode,
    path: req.path,
    method: req.method,
  });

  res.status(statusCode).json({
    status: "error",
    error,
  });
};

