
import {useEffect, useState} from 'react';
import {
  Bell,
  Search,
  Command,
  CheckCheck,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

import {api} from '../../services/api';
import {useSocketContext} from '../../context/SocketContext';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

export default function Navbar() {
  const socket = useSocketContext();
const user = useAuthStore((state) => state.user);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const [notificationResponse, countResponse] = await Promise.all([
        api.get('/notifications', {
          params: { page: 1, limit: 5 },
        }),
        api.get('/notifications/unread-count'),
      ]);

      setNotifications(notificationResponse.data.notifications || []);
      setUnreadCount(countResponse.data.unreadCount || 0);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (data: {
      notification: Notification;
    }) => {
      const notification = data?.notification;
      if (!notification) return;

      setNotifications((previous) => [
        notification,
        ...previous.filter((item) => item._id !== notification._id),
      ].slice(0, 5));

      if (!notification.isRead) {
        setUnreadCount((count) => count + 1);
      }
    };

    const handleNotificationRead = (data: {
      notificationId: string;
      isRead: boolean;
    }) => {
      setNotifications((previous) =>
        previous.map((item) =>
          item._id === data.notificationId
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    };

    const handleReadAll = () => {
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
    };

    const handleDeleted = (data: { notificationId: string }) => {
      setNotifications((previous) =>
        previous.filter((item) => item._id !== data.notificationId)
      );
    };

    socket.on('notification:new', handleNewNotification);
    socket.on('notification:read', handleNotificationRead);
    socket.on('notification:readAll', handleReadAll);
    socket.on('notification:deleted', handleDeleted);

    return () => {
      socket.off('notification:new', handleNewNotification);
      socket.off('notification:read', handleNotificationRead);
      socket.off('notification:readAll', handleReadAll);
      socket.off('notification:deleted', handleDeleted);
    };
  }, [socket]);

  const markAsRead = async (notification: Notification) => {
    if (notification.isRead) return;

    try {
      await api.patch(`/notifications/${notification._id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const formatTime = (date: string) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <header className="topbar">
      <div className="mobile-brand">
        TRAFFICMIND <span>AI</span>
      </div>

      <div className="searchbox">
        <Search size={16} />
        <input placeholder="Search junctions, incidents, vehicles..." />
        <kbd><Command size={11} /> K</kbd>
      </div>

      <div className="top-actions">
        <span className="system-status">
          <i /> All systems operational
        </span>

        <div style={{ position: 'relative' }}>
          <button
            className="icon-btn"
            aria-label="Notifications"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((previous) => !previous)}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <b>
                {unreadCount > 99 ? '99+' : unreadCount}
              </b>
            )}
          </button>

          {isOpen && (
            <div
              style={{
                position: 'absolute',
                top: '45px',
                right: 0,
                width: '340px',
                maxWidth: 'calc(100vw - 24px)',
                background: '#14283d',
                border: '1px solid #29445e',
                borderRadius: '10px',
                boxShadow: '0 12px 35px rgba(0,0,0,0.4)',
                zIndex: 1000,
                color: '#e5edf5',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #29445e',
                }}
              >
                <strong>Notifications ({unreadCount} unread)</strong>

                <div style={{ display: 'flex', gap: '10px' }}>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      title="Mark all as read"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#38bdf8',
                        cursor: 'pointer',
                      }}
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    onClick={() => setIsOpen(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
                {loading ? (
                  <p style={{ padding: '16px' }}>
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p
                    style={{
                      padding: '22px 14px',
                      textAlign: 'center',
                      color: '#94a3b8',
                    }}
                  >
                    No notifications available.
                  </p>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={() => markAsRead(notification)}
                      style={{
                        width: '100%',
                        padding: '13px',
                        display: 'block',
                        textAlign: 'left',
                        background: notification.isRead
                          ? 'transparent'
                          : 'rgba(56,189,248,0.08)',
                        border: 'none',
                        borderBottom: '1px solid #29445e',
                        color: '#e5edf5',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <strong style={{ fontSize: '12px' }}>
                          {notification.title}
                        </strong>

                        {!notification.isRead && (
                          <span
                            style={{
                              width: '7px',
                              height: '7px',
                              minWidth: '7px',
                              borderRadius: '50%',
                              background: '#38bdf8',
                              marginTop: '4px',
                            }}
                          />
                        )}
                      </div>

                      <p
                        style={{
                          fontSize: '11px',
                          color: '#a9bacb',
                          margin: '6px 0',
                        }}
                      >
                        {notification.message}
                      </p>

                      <small style={{ color: '#7f98ae', fontSize: '10px' }}>
                        {notification.type} · {formatTime(notification.createdAt)}
                      </small>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="avatar">
  {user?.name?.charAt(0).toUpperCase() || 'U'}
</div>
      </div>
    </header>
  );
}
