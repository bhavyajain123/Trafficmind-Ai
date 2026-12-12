
import {useEffect, useState} from 'react';
import {Activity, ShieldAlert, TrafficCone} from 'lucide-react';
import {api} from '../../services/api';
import { useSocketContext } from '../../context/SocketContext';


interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'incident' | 'emergency' | 'traffic' | 'signal' | 'accident' | 'system';
  priority: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  createdAt: string;
}

const getEventClass = (notification: Notification) => {
  if (
    notification.priority === 'critical' ||
    notification.priority === 'high'
  ) {
    return 'critical';
  }

  if (
    notification.type === 'traffic' ||
    notification.type === 'accident'
  ) {
    return 'warning';
  }

  return 'success';
};

const getEventIcon = (type: Notification['type'], eventClass: string) => {
  if (eventClass === 'critical') {
    return <ShieldAlert size={15} />;
  }

  if (type === 'traffic' || type === 'signal') {
    return <TrafficCone size={15} />;
  }

  return <Activity size={15} />;
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export default function LiveActivityFeed() {
  const [events, setEvents] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const socket = useSocketContext();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/notifications', {
          params: {
            page: 1,
            limit: 5,
          },
        });

        setEvents(response.data.notifications || []);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
        setError('Unable to load recent activity.');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
  if (!socket) return;

  const handleNewNotification = (data: {
    notification: Notification;
  }) => {
    if (!data?.notification) return;

    setEvents((previous) => {
      const alreadyExists = previous.some(
        (event) => event._id === data.notification._id
      );

      if (alreadyExists) return previous;

      return [data.notification, ...previous].slice(0, 5);
    });
  };

  socket.on('notification:new', handleNewNotification);

  return () => {
    socket.off('notification:new', handleNewNotification);
  };
}, [socket]);

  if (loading) {
    return (
      <div className="activity-feed">
        Loading recent activity...
      </div>
    );
  }

  if (error) {
    return (
      <div className="activity-feed">
        {error}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="activity-feed">
        No recent activity available.
      </div>
    );
  }

  return (
    <div className="activity-feed">
      {events.map((event) => {
        const eventClass = getEventClass(event);

        return (
          <div className="activity-row" key={event._id}>
            <span className={`activity-icon ${eventClass}`}>
              {getEventIcon(event.type, eventClass)}
            </span>

            <div>
              <strong>{event.title}</strong>
              <small>
                {formatTime(event.createdAt)} · {event.type} · {event.message}
              </small>
            </div>
          </div>
        );
      })}
    </div>
  );
}
