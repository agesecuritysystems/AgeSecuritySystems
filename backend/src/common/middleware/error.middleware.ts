import type { ErrorRequestHandler, RequestHandler } from "express";

import { Prisma } from "../../../generated/prisma/client";
import { AppError } from "../utils/api-error.js";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined && { errors: err.errors }),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.filter((item): item is string => typeof item === "string")
        : [];
      const message =
        target.length > 0
          ? `A record with this ${target.join(", ")} already exists`
          : "A record with this unique value already exists";

      res.status(409).json({
        success: false,
        message,
      });
      return;
    }

    if (err.code === "P2003") {
      res.status(409).json({
        success: false,
        message: "Operation cannot be completed because the record is referenced by other records",
      });
      return;
    }

    if (err.code === "P2025") {
      res.status(404).json({
        success: false,
        message: "Record not found",
      });
      return;
    }
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  console.error("Unhandled error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
