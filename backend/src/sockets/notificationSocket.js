export const emitNotification = (io, notification) => {
    if (!io || !notification) {
        return;
    }

    const recipientId =notification.recipient?._id?.toString() ||notification.recipient?.toString();

    if (!recipientId) {return;

    }

    io.to(`user:${recipientId}`).emit("notification:new", {
        success: true,
        message: "You have received a new notification",
        notification
    });
};

export const emitNotificationRead = (io, notification) => {
    if (!io || !notification) {
        return;
    }

    const recipientId =
        notification.recipient?._id?.toString() ||
        notification.recipient?.toString();

    if (!recipientId) {
        return;
    }

    io.to(`user:${recipientId}`).emit("notification:read", {
        notificationId: notification._id,
        isRead: true,
        readAt: notification.readAt
    });
};

export const emitAllNotificationsRead = (io, userId) => {
    if (!io || !userId) {
        return;
    }
    io.to(`user:${userId}`).emit("notification:readAll", {
        success: true,
        message: "All notifications marked as read"
    });
};

export const emitNotificationDeleted = (io, notification) => {
    if (!io || !notification) {
        return;
    }

    const recipientId =
        notification.recipient?._id?.toString() ||
        notification.recipient?.toString();

    if (!recipientId) {
        return;
    }

    io.to(`user:${recipientId}`).emit("notification:deleted", {
        notificationId: notification._id
    });
};
