
import {
    createNotification as createNotificationService,
    getNotifications as getNotificationsService,
    getNotificationById as getNotificationByIdService,
    getUnreadNotificationCount as getUnreadNotificationCountService,
    markNotificationAsRead as markNotificationAsReadService,
    markAllNotificationsAsRead as markAllNotificationsAsReadService,
    deleteNotification as deleteNotificationService,
    deleteReadNotifications as deleteReadNotificationsService
} from "../services/notificationService.js";


export const createNotification = async (req, res, next) => {
    try {const io = req.app.get("io");

        const notification = await createNotificationService(req.body, io);

        res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notification
        });
    } catch (error) { next(error); }
};


export const getNotifications = async (req, res, next) => {
    try {
        const result = await getNotificationsService(
    req.user._id,
    req.validatedQuery || req.query
);
        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

export const getNotificationById = async (req, res, next) => {
    try {
        const notification = await getNotificationByIdService(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Notification fetched successfully",
            notification
        });
    } catch (error) {
        next(error);
    }
};

export const getUnreadNotificationCount = async (req, res, next) => {
    try {
        const result = await getUnreadNotificationCountService(
            req.user._id
        );

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};


export const markNotificationAsRead = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const notification = await markNotificationAsReadService(
            req.params.id,
            req.user._id,
            io
        );

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsAsRead = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const result = await markAllNotificationsAsReadService(
            req.user._id,
            io
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            ...result
        });
    } catch (error) {
        next(error);
    }
};


export const deleteNotification = async (req, res, next) => {
    try {
        const io = req.app.get("io");

        const notification = await deleteNotificationService(
            req.params.id,
            req.user._id,
            io
        );

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
            notification
        });
    } catch (error) {
        next(error);
    }
};


export const deleteReadNotifications = async (req, res, next) => {
    try {
        const result = await deleteReadNotificationsService(
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Read notifications deleted successfully",
            ...result
        });
    } catch (error) {
        next(error);
    }
};
