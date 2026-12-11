import type { z } from "zod";

import type {
  applyDealerSchema,
  createDealerSchema,
  updateDealerSchema,
  listDealersQuerySchema,
} from "./dealer.schema.js";

export type ApplyDealerInput = z.infer<typeof applyDealerSchema>;
export type CreateDealerInput = z.infer<typeof createDealerSchema>;
export type UpdateDealerInput = z.infer<typeof updateDealerSchema>;
export type ListDealersQuery = z.infer<typeof listDealersQuerySchema>;

export interface DealerActorContext {
  userId: string;
  isStaffOrAdmin: boolean;
}
