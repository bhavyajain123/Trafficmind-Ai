
import { z } from "zod";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");


const roadClosureFieldsSchema = z.object({
    roadName: z.string().trim().min(2).max(150),
    description: z.string().trim().min(5).max(1000),

    reason: z.enum([
        "construction",
        "accident",
        "maintenance",
        "public_event",
        "emergency",
        "other"
    ]),

    closureType: z.enum(["full", "partial"]).optional(),

    affectedJunctions: z.array(objectIdSchema).optional(),

    startLocation: z.string().trim().min(2).max(200),
    endLocation: z.string().trim().min(2).max(200),

    diversionRoute: z.string().trim().max(500).optional(),

    startTime: z.coerce.date(),
    expectedEndTime: z.coerce.date()
});


export const createRoadClosureSchema = roadClosureFieldsSchema
    .extend({
        closureType: z.enum(["full", "partial"]).default("full"),
        affectedJunctions: z.array(objectIdSchema).default([]),
        diversionRoute: z.string().trim().max(500).default("")
    })
    .refine(
        (data) => data.expectedEndTime > data.startTime,
        {
            message: "Expected end time must be after start time",
            path: ["expectedEndTime"]
        }
    );


export const updateRoadClosureSchema = roadClosureFieldsSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field is required"
        }
    )
    .refine(
        (data) =>
            !data.startTime ||
            !data.expectedEndTime ||
            data.expectedEndTime > data.startTime,
        {
            message: "Expected end time must be after start time",
            path: ["expectedEndTime"]
        }
    );


export const updateRoadClosureStatusSchema = z.object({
    status: z.enum(["scheduled", "active", "completed", "cancelled"])
});


export const getRoadClosuresQuerySchema = z.object({
    status: z.enum(["scheduled", "active", "completed", "cancelled"]).optional(),

    reason: z.enum([
        "construction",
        "accident",
        "maintenance",
        "public_event",
        "emergency",
        "other"
    ]).optional(),

    closureType: z.enum(["full", "partial"]).optional(),

    junction: objectIdSchema.optional()
});
