import {z} from "zod";

const junctionIdSchema=z
  .string()
    .trim()
    .min(1, "Junction ID is required")
    .max(50, "Junction ID is too long")
    .transform((value) => value.toUpperCase());

    export const createGreenCorridorSchema= z
    .object({
        vehicleType:z.enum(["ambulance","fire_brigade","police","other"]),

        vehicleNumber:z
           .string()
            .trim()
            .min(3, "Vehicle number is required")
            .max(20, "Vehicle number is too long"),

            sourceJunctionId: junctionIdSchema,
            destinationJunctionId: junctionIdSchema
    })
    .refine((data)=> data.sourceJunctionId !== data.destinationJunctionId,{
        message:"source and destination must be different",
        path:["destinationJunctionId"]
    });

    export const updateGreenCorridorStatusSchema= z.object({
        status: z.enum(["active","completed","cancelled"])
    });