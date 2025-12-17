import { Request, Response } from "express";
import { HealthCheckResponse } from "../types";
import { getDatabaseStatus } from "../config/database";

const startTime = Date.now();

export const getHealth = (_req: Request, res: Response): void => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);
  const databaseStatus = getDatabaseStatus();

  const health: HealthCheckResponse = {
    status: databaseStatus === "connected" ? "ok" : "error",
    timestamp: new Date().toISOString(),
    uptime,
    database: databaseStatus,
  };

  const statusCode = health.status === "ok" ? 200 : 503;
  res.status(statusCode).json(health);
};

