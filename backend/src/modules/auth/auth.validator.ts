import type {RequestHandler } from "express"
import { updateProfileSchema } from "./auth.schema.js"

export const validateUpdateProfile: RequestHandler = (
    req,
    res,
    next
) => {
 const result = updateProfileSchema.safeParse(req.body);

 if(!result.success){
    res.status(400).json({
        success:false,
        message: "Invalid profile data",
        errors: result.error.issues
    })
    return;
 }

 req.body = result.data
 next()

}

