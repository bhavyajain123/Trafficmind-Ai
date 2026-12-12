
import {z} from "zod";
const junctionIdSchema = z
    .string()
    .trim()
    .min(1, "Junction ID is required")
    .max(50, "Junction ID is too long")
    .transform((value) => value.toUpperCase());

export const optimizeRouteSchema = z
    .object({
        sourceJunctionId: junctionIdSchema,
        destinationJunctionId: junctionIdSchema
    })
    .refine(
        (data) => data.sourceJunctionId !== data.destinationJunctionId,
        {
            message: "Source and destination junctions must be different",
            path: ["destinationJunctionId"]
        }
    );
