import { z } from "zod";

interface DecimalSchemaOptions {
  label: string;
  min?: number;
  max?: number;
  maxDecimals?: number;
}

const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;

export const createDecimalSchema = ({
  label,
  min = 0,
  max,
  maxDecimals = 2,
}: DecimalSchemaOptions) => {
  return z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "number" ? String(val) : val.trim()))
    .refine((val) => val.length > 0 && DECIMAL_PATTERN.test(val), {
      message: `${label} must be a valid non-negative decimal number`,
    })
    .refine(
      (val) => {
        const parts = val.split(".");
        const fraction = parts[1];
        return !fraction || fraction.length <= maxDecimals;
      },
      {
        message: `${label} can have at most ${maxDecimals} decimal places`,
      },
    )
    .refine(
      (val) => {
        const num = Number(val);
        return Number.isFinite(num) && num >= min;
      },
      {
        message: `${label} must be at least ${min}`,
      },
    )
    .refine(
      (val) => {
        if (max === undefined) {
          return true;
        }
        const num = Number(val);
        return Number.isFinite(num) && num <= max;
      },
      {
        message: `${label} must be at most ${max}`,
      },
    );
};
