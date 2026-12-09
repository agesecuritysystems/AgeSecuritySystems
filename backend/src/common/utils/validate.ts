import type { RequestHandler, Response } from "express";
import { z, type ZodType } from "zod";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export const idParamSchema = z.object({
  id: z.string().trim().min(1, "ID is required"),
});

export const validateRequest = (schemas: ValidationSchemas): RequestHandler => {
  return (req, res, next) => {
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        res.status(400).json({
          success: false,
          message: "Invalid route parameters",
          errors: result.error.issues,
        });
        return;
      }
      res.locals.validatedParams = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        res.status(400).json({
          success: false,
          message: "Invalid query parameters",
          errors: result.error.issues,
        });
        return;
      }
      res.locals.validatedQuery = result.data;
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          success: false,
          message: "Invalid request data",
          errors: result.error.issues,
        });
        return;
      }
      req.body = result.data;
    }

    next();
  };
};

export const getValidatedParams = <T>(res: Response): T => {
  return res.locals.validatedParams as T;
};

export const getValidatedQuery = <T>(res: Response): T => {
  return res.locals.validatedQuery as T;
};
