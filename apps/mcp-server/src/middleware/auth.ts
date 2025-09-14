import { Request, Response, NextFunction } from "express";
import { config } from "../utils/config.js";
import logger from "../utils/logger.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name?: string;
  };
}

export function authenticateApiKey(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  // Skip authentication in development if no API key is configured
  if (config.nodeEnv === "development" && !config.auth.apiKey) {
    logger.warn("API key authentication disabled in development mode");
    return next();
  }

  const authHeader = req.headers.authorization;
  const apiKey = req.headers["x-api-key"] as string;

  let providedKey: string | undefined;

  // Check for API key in Authorization header (Bearer token)
  if (authHeader && authHeader.startsWith("Bearer ")) {
    providedKey = authHeader.substring(7);
  }
  // Check for API key in x-api-key header
  else if (apiKey) {
    providedKey = apiKey;
  }

  if (!providedKey) {
    logger.warn("Authentication failed: No API key provided", {
      ip: req.ip,
      userAgent: req.get("User-Agent"),
      path: req.path,
    });

    res.status(401).json({
      error: "Authentication required",
      code: "AUTH_REQUIRED",
      message:
        "API key must be provided via Authorization header or x-api-key header",
    });
    return;
  }

  if (!config.auth.apiKey || providedKey !== config.auth.apiKey) {
    logger.warn("Authentication failed: Invalid API key", {
      ip: req.ip,
      userAgent: req.get("User-Agent"),
      path: req.path,
      providedKeyPrefix: providedKey.substring(0, 8) + "...",
    });

    res.status(401).json({
      error: "Invalid API key",
      code: "AUTH_INVALID",
      message: "The provided API key is not valid",
    });
    return;
  }

  // Set user information (you can expand this based on your needs)
  req.user = {
    id: "api-user", // You might want to implement proper user identification
    name: "API User",
  };

  logger.info("Authentication successful", {
    userId: req.user.id,
    ip: req.ip,
    path: req.path,
  });

  next();
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  // This middleware adds user information if authentication is provided,
  // but doesn't reject requests without authentication

  const authHeader = req.headers.authorization;
  const apiKey = req.headers["x-api-key"] as string;

  let providedKey: string | undefined;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    providedKey = authHeader.substring(7);
  } else if (apiKey) {
    providedKey = apiKey;
  }

  if (providedKey && config.auth.apiKey && providedKey === config.auth.apiKey) {
    req.user = {
      id: "api-user",
      name: "API User",
    };
  }

  next();
}
