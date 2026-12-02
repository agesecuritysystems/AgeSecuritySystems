// to validate incoming data
import { z } from "zod"

export const updateProfileSchema = z
.object({
    name:z.string().trim().min(2).max(100).optional(),
    image: z.url().nullable().optional()
})
.refine(
    (data) => data.name !== undefined || data.image !== undefined,
    {
        message: "At least one field must be provided"
    },
)

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;




