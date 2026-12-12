
import express from "express";
import {z} from "zod";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createNotification,
    getNotifications,
    getNotificationById,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteReadNotifications
} from "../controllers/notificationController.js";

const router = express.Router();


const createNotificationSchema = z.object({
    recipient: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid recipient ID"
    ),

    title: z.string().trim().min(1).max(150),

    message: z.string().trim().min(1).max(1000),

    type: z.enum([
        "incident",
        "emergency",
        "traffic",
        "signal",
        "accident",
        "system"
    ]),

    priority: z.enum([
        "low",
        "medium",
        "high",
        "critical"
    ]).optional(),

    relatedEntity: z.object({
        entityType: z.enum([
            "Incident",
            "Emergency",
            "Traffic",
            "Signal",
            "Accident"
        ]).optional(),

        entityId: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid related entity ID"
        ).optional()
    }).optional()
});


const notificationQuerySchema = z.object({
    isRead: z.enum(["true", "false"]).optional(),

    type: z.enum([
        "incident",
        "emergency",
        "traffic",
        "signal",
        "accident",
        "system"
    ]).optional(),

    priority: z.enum([
        "low",
        "medium",
        "high",
        "critical"
    ]).optional(),

    page: z.coerce.number().int().min(1).optional(),

    limit: z.coerce.number().int().min(1).max(100).optional()
});


router.use(protect);


router.post(
    "/",
    authorizeRoles("admin"),
    validate(createNotificationSchema),
    createNotification
);


router.get("/", validate(notificationQuerySchema, "query"), getNotifications);


router.get(
    "/unread-count",
    getUnreadNotificationCount
);


router.patch(
    "/read-all",
    markAllNotificationsAsRead
);


router.delete(
    "/read",
    deleteReadNotifications
);


router.get(
    "/:id",
    getNotificationById
);


router.patch(
    "/:id/read",
    markNotificationAsRead
);

router.delete(
    "/:id",
    deleteNotification
);

export default router;
