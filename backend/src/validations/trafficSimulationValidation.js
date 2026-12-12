import {z} from "zod";

const junctionIdSchema=z
    .string()
    .trim()
    .min(1, "Junction ID is required")
    .max(50, "Junction ID is too long")
    .transform((value) => value.toUpperCase());

    export const createTrafficSimulationSchema= z.object({
        name:z
           .string()
        .trim()
        .min(3, "Simulation name must be at least 3 characters")
        .max(100, "Simulation name is too long"),

        description:z
        .string()
        .trim()
        .max(500, "Description is too long")
        .optional(),

        junctionId: junctionIdSchema,

        scenario:z.enum([
        "normal_traffic",
        "heavy_traffic",
        "peak_hour",
        "signal_optimization",
        "emergency_scenario"
        ]),
  input: z.object({
        vehicleCount: z
            .number()
            .int()
            .min(0, "Vehicle count cannot be negative")
            .max(100000),

        trafficDensity: z.enum(["low", "medium", "high"]),

        averageSpeed: z
            .number()
            .min(0)
            .max(200)
            .optional(),

        simulationDuration: z
            .number()
            .int()
            .min(1)
            .max(3600),

        signalTiming: z.object({
            greenTime: z.number().int().min(1).max(300),
            yellowTime: z.number().int().min(1).max(30).optional(),
            redTime: z.number().int().min(1).max(300)
        })
    })
});

export const updateTrafficSimulationStatusSchema = z.object({
    status: z.literal("cancelled")
});

    