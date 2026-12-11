import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";
import { listOutstandingQuerySchema } from "../payments/payment.schema.js";

export const dashboardRangeQuerySchema = z
  .object({
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .refine(
    (data) => {
      if (data.fromDate && data.toDate) {
        return data.fromDate.getTime() <= data.toDate.getTime();
      }
      return true;
    },
    {
      message: "fromDate cannot be later than toDate",
    },
  );

export const dashboardStockAlertsQuerySchema = paginationQuerySchema.extend({
  onlyOutOfStock: z.enum(["true", "false"]).default("false"),
});

export const dashboardOutstandingQuerySchema = listOutstandingQuerySchema;
