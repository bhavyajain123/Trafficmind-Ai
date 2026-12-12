
import { api } from './api';

export type NotificationType =
  | 'incident'
  | 'emergency'
  | 'traffic'
  | 'signal'
  | 'accident'
  | 'system';

export type NotificationPriority =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export type RelatedEntityType =
  | 'Incident'
  | 'Emergency'
  | 'Traffic'
  | 'Signal'
  | 'Accident';

export interface RelatedEntity {
  entityType?: RelatedEntityType;
  entityId?: string;
}

export interface AppNotification {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  relatedEntity?: RelatedEntity;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPayload {
  recipient: string;
  title: string;
  message: string;
  type: NotificationType;
  priority?: NotificationPriority;
  relatedEntity?: RelatedEntity;
}

export interface NotificationFilters {
  isRead?: boolean;
  type?: NotificationType;
  priority?: NotificationPriority;
  page?: number;
  limit?: number;
}

interface NotificationListResponse {
  success: boolean;
  notifications: AppNotification[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface NotificationResponse {
  success: boolean;
  message: string;
  notification: AppNotification;
}

interface UnreadCountResponse {
  success: boolean;
  unreadCount: number;
}

interface ReadAllResponse {
  success: boolean;
  message: string;
  modifiedCount: number;
}

interface DeleteReadResponse {
  success: boolean;
  message: string;
  deletedCount: number;
}

export const notificationService = {
  async list(filters: NotificationFilters = {}) {
    const params = {
      ...filters,
      isRead:
        filters.isRead === undefined
          ? undefined
          : String(filters.isRead),
    };

    const response = await api.get<NotificationListResponse>(
      '/notifications',
      { params }
    );

    return response.data;
  },

  async getById(id: string): Promise<AppNotification> {
    const response = await api.get<NotificationResponse>(
      `/notifications/${id}`
    );

    return response.data.notification;
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<UnreadCountResponse>(
      '/notifications/unread-count'
    );

    return response.data.unreadCount;
  },

  async create(payload: NotificationPayload): Promise<AppNotification> {
    const response = await api.post<NotificationResponse>(
      '/notifications',
      payload
    );

    return response.data.notification;
  },

  async markAsRead(id: string): Promise<AppNotification> {
    const response = await api.patch<NotificationResponse>(
      `/notifications/${id}/read`
    );

    return response.data.notification;
  },

  async markAllAsRead(): Promise<number> {
    const response = await api.patch<ReadAllResponse>(
      '/notifications/read-all'
    );

    return response.data.modifiedCount;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/notifications/${id}`);
  },

  async deleteRead(): Promise<number> {
    const response = await api.delete<DeleteReadResponse>(
      '/notifications/read'
    );

    return response.data.deletedCount;
  },
};
