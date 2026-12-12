
import { useCallback, useEffect, useState } from 'react';
import {
  Bell, CheckCheck, Trash2, RefreshCw,
  AlertTriangle, Activity, Siren, Info
} from 'lucide-react';

import PageHeader from '../../components/common/PageHeader';
import {
  notificationService,
  type AppNotification,
} from '../../services/notificationService';
import { useSocketContext } from '../../context/SocketContext';



type Filter = 'all' | 'unread' | 'read';

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function Notifications() {
  const socket = useSocketContext();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0, page: 1, limit: 10, totalPages: 1
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
const fetchNotifications = useCallback(async () => {
  setLoading(true);
  setError('');

  try {
    const [listResponse, count] = await Promise.all([
      notificationService.list({
        page,
        limit: 10,
        isRead:
          filter === 'unread'
            ? false
            : filter === 'read'
              ? true
              : undefined,
      }),
      notificationService.getUnreadCount(),
    ]);

    setNotifications(listResponse.notifications);
    setPagination(listResponse.pagination);
    setUnreadCount(count);
  } catch (err) {
    console.error('Notification fetch error:', err);
    setError('Unable to load notifications. Please try again.');
  } finally {
    setLoading(false);
  }
}, [page, filter]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!socket) return;

    const handleNew = () => {
      fetchNotifications();
    };

    const handleRead = () => {
      fetchNotifications();
    };

    const handleReadAll = () => {
      fetchNotifications();
    };

    const handleDelete = () => {
      fetchNotifications();
    };

    socket.on('notification:new', handleNew);
    socket.on('notification:read', handleRead);
    socket.on('notification:readAll', handleReadAll);
    socket.on('notification:deleted', handleDelete);

    return () => {
      socket.off('notification:new', handleNew);
      socket.off('notification:read', handleRead);
      socket.off('notification:readAll', handleReadAll);
      socket.off('notification:deleted', handleDelete);
    };
  }, [socket, fetchNotifications]);
const markAsRead = async (id: string) => {
  try {
    await notificationService.markAsRead(id);
    await fetchNotifications();
  } catch (err) {
    console.error(err);
    setError('Could not mark notification as read.');
  }
};

const markAllAsRead = async () => {
  try {
    await notificationService.markAllAsRead();
    await fetchNotifications();
  } catch (err) {
    console.error(err);
    setError('Could not mark all notifications as read.');
  }
};

const deleteNotification = async (id: string) => {
  try {
    await notificationService.delete(id);
    await fetchNotifications();
  } catch (err) {
    console.error(err);
    setError('Could not delete notification.');
  }
};
const deleteAllRead = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to delete all read notifications?'
  );

  if (!confirmed) return;

  try {
    await notificationService.deleteRead();
    setPage(1);
    await fetchNotifications();
  } catch (err) {
    console.error(err);
    setError('Could not delete read notifications.');
  }
};
  const formatDate = (date: string) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

  const getIcon = (type: string) => {
    if (type === 'emergency' || type === 'accident') return <Siren size={19} />;
    if (type === 'traffic') return <Activity size={19} />;
    if (type === 'incident') return <AlertTriangle size={19} />;
    return <Info size={19} />;
  };

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Monitor traffic alerts, emergencies and system notifications."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Notification Center</h3>
              <p>{pagination.total} notifications · {unreadCount} unread</p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={fetchNotifications}>
                <RefreshCw size={15} /> Refresh
              </button>

              {unreadCount > 0 && (
                <button className="btn btn-primary" onClick={markAllAsRead}>
                  <CheckCheck size={15} /> Mark all read
                </button>
                
              )}
              <button
  className="btn btn-secondary"
  onClick={deleteAllRead}
  disabled={pagination.total === 0}
>
  <Trash2 size={15} /> Delete read
</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
            {(['all', 'unread', 'read'] as Filter[]).map((item) => (
              <button
                key={item}
                className={`btn ${filter === item ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setFilter(item);
                  setPage(1);
                }}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {error && <p className="notice" role="alert">{error}</p>}

          {loading ? (
            <p>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <div style={{ padding: 35, textAlign: 'center' }}>
              <Bell size={30} />
              <p>No notifications found.</p>
            </div>
          ) : (
            <div>
              {notifications.map((item) => (
                <div
                  key={item._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: 16,
                    borderBottom: '1px solid var(--border-color, #29445e)',
                    background: item.isRead ? 'transparent' : 'rgba(56,189,248,0.06)'
                  }}
                >
                  <div style={{ minWidth: 25 }}>
                    {getIcon(item.type)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong>{item.title}</strong>
                      {!item.isRead && (
                        <span className="badge badge-blue">NEW</span>
                      )}
                      <span className={`badge ${item.priority === 'critical' || item.priority === 'high' ? 'badge-red' : 'badge-amber'}`}>
                        {item.priority?.toUpperCase()}
                      </span>
                    </div>

                    <p style={{ margin: '7px 0', color: '#94a3b8' }}>
                      {item.message}
                    </p>

                    <small style={{ color: '#7f98ae' }}>
                      {item.type} · {formatDate(item.createdAt)}
                    </small>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    {!item.isRead && (
                      <button
                        className="icon-btn"
                        title="Mark as read"
                        onClick={() => markAsRead(item._id)}
                      >
                        <CheckCheck size={16} />
                      </button>
                    )}

                    <button
                      className="icon-btn"
                      title="Delete notification"
                      onClick={() => deleteNotification(item._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 20,
            gap: 12
          }}>
            <small>
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
            </small>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>

              <button
                className="btn btn-secondary"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
