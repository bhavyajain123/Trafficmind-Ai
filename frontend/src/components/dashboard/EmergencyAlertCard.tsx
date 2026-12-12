
import { useCallback, useEffect, useState } from 'react';
import { Siren, ArrowUpRight, RefreshCw } from 'lucide-react';

import { emergencyService } from '../../services/emergencyService';
import { useSocketContext } from '../../context/SocketContext';

interface Emergency {
  _id: string;
  emergencyId: string;
  emergencyType: string;
  title: string;
  location?: {
    address?: string;
  };
  status: string;
  priority: string;
  createdAt: string;
}

export default function EmergencyAlertCard() {
  const socket = useSocketContext();

  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEmergencies = useCallback(async () => {
    try {
      setError('');
      const response = await emergencyService.list();
      setEmergencies(response.emergencies || []);
    } catch (err) {
      console.error('Failed to fetch emergencies:', err);
      setError('Unable to load emergency events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmergencies();
  }, [fetchEmergencies]);

  useEffect(() => {
    if (!socket) return;

    const refreshEmergencies = () => {
      fetchEmergencies();
    };

    socket.on('emergency:created', refreshEmergencies);
    socket.on('emergency:assigned', refreshEmergencies);
    socket.on('emergency:statusChanged', refreshEmergencies);
    socket.on('emergency:updated', refreshEmergencies);

    return () => {
      socket.off('emergency:created', refreshEmergencies);
      socket.off('emergency:assigned', refreshEmergencies);
      socket.off('emergency:statusChanged', refreshEmergencies);
      socket.off('emergency:updated', refreshEmergencies);
    };
  }, [socket, fetchEmergencies]);

  const activeStatuses = [
    'pending',
    'acknowledged',
    'dispatched',
    'onScene',
  ];

  const activeEmergencies = emergencies
    .filter((emergency) => activeStatuses.includes(emergency.status))
    .sort((a, b) => {
      const priorityOrder: Record<string, number> = {
        critical: 0,
        high: 1,
        medium: 2,
        low: 3,
      };

      return (
        (priorityOrder[a.priority] ?? 4) -
        (priorityOrder[b.priority] ?? 4)
      );
    });

  const getBadgeClass = (priority: string) => {
    if (priority === 'critical' || priority === 'high') {
      return 'badge-red';
    }

    return 'badge-amber';
  };

  if (loading) {
    return <div className="emergency-list">Loading emergency events...</div>;
  }

  if (error) {
    return (
      <div className="emergency-list">
        <p>{error}</p>
        <button className="btn btn-secondary" onClick={fetchEmergencies}>
          <RefreshCw size={15} /> Retry
        </button>
      </div>
    );
  }

  if (activeEmergencies.length === 0) {
    return (
      <div className="emergency-list">
        No active emergency events.
      </div>
    );
  }

  return (
    <div className="emergency-list">
      {activeEmergencies.slice(0, 5).map((emergency) => (
        <div className="emergency-row" key={emergency._id}>
          <span className="emergency-icon">
            <Siren size={17} />
          </span>

          <div className="emergency-info">
            <strong>
              {emergency.title} · {emergency.emergencyId}
            </strong>

            <small>
              {emergency.location?.address || 'Location unavailable'}
            </small>
          </div>

          <span className={`badge ${getBadgeClass(emergency.priority)}`}>
            {emergency.status === 'onScene'
              ? 'ON SCENE'
              : emergency.status.toUpperCase()}
          </span>

          <ArrowUpRight size={15} />
        </div>
      ))}
    </div>
  );
}
