import { Request, Response } from "express";
import { ApiError } from "../types";

export const notFound = (req: Request, res: Response): void => {
  const error: ApiError = {
    message: `Route ${req.method} ${req.originalUrl} not found`,
    code: "NOT_FOUND",
  };

  res.status(404).json({
    status: "error",
    error,
  });
};

