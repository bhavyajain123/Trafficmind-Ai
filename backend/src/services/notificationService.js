
import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import {
    emitNotification,
    emitNotificationRead,
    emitAllNotificationsRead,
    emitNotificationDeleted
} from "../sockets/notificationSocket.js";
import User from "../models/User.js";

const createError = (message, statusCode) => {const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

export const createNotification = async (data, io) => {
    const recipient = await User.findById(data.recipient);

    if (!recipient) {
        throw createError("Notification recipient not found", 404);
    }

    if (!recipient.isActive) {
        throw createError("Cannot notify an inactive user", 400);
    }
    const notification = await Notification.create(data);
    if (io) {emitNotification(io, notification);}

    return notification;
};

export const getNotifications = async (userId, filters = {}) => {
    const query = {
        recipient: userId
    };

    if (filters.isRead !== undefined) {
        query.isRead = filters.isRead === "true";
    }

    if (filters.type) {
        query.type = filters.type;
    }

    if (filters.priority) {
        query.priority = filters.priority;
    }

    const limit = Math.min(
        Math.max(Number(filters.limit) || 20, 1),
        100
    );

    const page = Math.max(Number(filters.page) || 1, 1);
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
        Notification.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Notification.countDocuments(query)
    ]);

    return {
        notifications,
        pagination: {total,page,limit,totalPages: Math.ceil(total / limit)}
    };
};


export const getNotificationById = async (id, userId) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid notification ID", 400);
    }

    const notification = await Notification.findOne({
        _id: id,
        recipient: userId
    });

    if (!notification) {
        throw createError("Notification not found", 404);
    }

    return notification;
};

export const getUnreadNotificationCount = async (userId) => {
    const count = await Notification.countDocuments({
        recipient: userId,
        isRead: false
    });

    return { unreadCount: count };
};



export const markNotificationAsRead = async (id, userId, io) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid notification ID", 400);
    }

    const notification = await Notification.findOne({
        _id: id,
        recipient: userId
    });

    if (!notification) {
        throw createError("Notification not found", 404);
    }

    if (!notification.isRead) {
        notification.isRead = true;
        notification.readAt = new Date();

        await notification.save();

        if (io) {
            emitNotificationRead(io, notification);
        }
    }

    return notification;
};




export const markAllNotificationsAsRead = async (userId, io) => {
    const result = await Notification.updateMany(
        {
            recipient: userId,
            isRead: false
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );

    if (result.modifiedCount > 0 && io) {
        emitAllNotificationsRead(io, userId);
    }

    return {
        modifiedCount: result.modifiedCount
    };
};



export const deleteNotification = async (id, userId, io) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid notification ID", 400);
    }

    const notification = await Notification.findOneAndDelete({
        _id: id,
        recipient: userId
    });

    if (!notification) {
        throw createError("Notification not found", 404);
    }

    if (io) {
        emitNotificationDeleted(io, notification);
    }

    return notification;
};

export const deleteReadNotifications = async (userId) => {
    const result = await Notification.deleteMany({
        recipient: userId,
        isRead: true
    });

    return {
        deletedCount: result.deletedCount
    };
};
