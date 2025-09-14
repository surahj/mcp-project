import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.js";

export interface LoggingRequest extends Request {
  requestId?: string;
  startTime?: number;
}

export function requestLogging(
  req: LoggingRequest,
  res: Response,
  next: NextFunction
): void {
  // Generate unique request ID
  req.requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  req.startTime = Date.now();

  // Log incoming request
  logger.info("Incoming request", {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    contentType: req.get("Content-Type"),
    contentLength: req.get("Content-Length"),
  });

  // Override res.json to log response
  const originalJson = res.json;
  res.json = function (body: unknown) {
    const duration = Date.now() - (req.startTime || 0);

    logger.info("Response sent", {
      requestId: req.requestId,
      statusCode: res.statusCode,
      duration,
      contentLength: JSON.stringify(body).length,
    });

    return originalJson.call(this, body);
  };

  // Log response when finished
  res.on("finish", () => {
    const duration = Date.now() - (req.startTime || 0);

    logger.info("Request completed", {
      requestId: req.requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
    });
  });

  next();
}

export function errorLogging(
  error: Error,
  req: LoggingRequest,
  res: Response,
  _next: NextFunction
): void {
  const duration = Date.now() - (req.startTime || 0);

  logger.error("Request error", {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    error: error.message,
    stack: error.stack,
    duration,
  });

  // Send error response
  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
    requestId: req.requestId,
    ...(process.env.NODE_ENV === "development" && {
      details: error.message,
      stack: error.stack,
    }),
  });
}
