
import {useCallback, useEffect, useState} from 'react';
import {api} from '../../services/api';
import {
  junctionService,
  type Junction
} from '../../services/junctionService';
import {useSocketContext} from '../../context/SocketContext';

interface TrafficRecord {
  _id: string;
  junction: {
    _id: string;
    junctionId: string;
    name: string;
  } | null;
  vehicleCount: number;
  averageSpeed: number;
  congestionLevel: 'low' | 'medium' | 'high';
  predictionTime: string;
}

interface TrafficResponse {
  success: boolean;
  trafficRecords: TrafficRecord[];
}

interface JunctionMonitorData {
  junction: Junction;
  vehicleCount: number;
  averageSpeed: number;
  congestionLevel: 'low' | 'medium' | 'high' | 'unknown';
  predictionTime?: string;
}

interface TrafficEvent {
  traffic: TrafficRecord;
}

interface CongestionEvent {
  junctionId: string;
  congestionLevel: 'low' | 'medium' | 'high';
  vehicleCount: number;
}

interface DeletedEvent {
  trafficId: string;
  junctionId: string;
}

export default function LaneMonitor() {
  const socket = useSocketContext();

  const [items, setItems] = useState<JunctionMonitorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');

      const [junctions, trafficResponse] = await Promise.all([
        junctionService.list(),
        api.get<TrafficResponse>('/traffic')
      ]);

      const trafficRecords = trafficResponse.data.trafficRecords ?? [];
      const latestByJunction = new Map<string, TrafficRecord>();

      for (const record of trafficRecords) {
        const junctionId = record.junction?._id;
        if (!junctionId) continue;

        const existing = latestByJunction.get(junctionId);

        if (
          !existing ||
          new Date(record.predictionTime).getTime() >
            new Date(existing.predictionTime).getTime()
        ) {
          latestByJunction.set(junctionId, record);
        }
      }

      const monitoringData: JunctionMonitorData[] = junctions.map(
        (junction) => {
          const traffic = latestByJunction.get(junction._id);

          return {
            junction,
            vehicleCount: traffic?.vehicleCount ?? 0,
            averageSpeed: traffic?.averageSpeed ?? 0,
            congestionLevel:
              traffic?.congestionLevel ?? 'unknown',
            predictionTime: traffic?.predictionTime
          };
        }
      );

      setItems(monitoringData);
    } catch (err) {
      console.error('Junction monitoring error:', err);
      setError('Unable to load junction monitoring data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const junctionIdsKey = items
    .map((item) => item.junction._id)
    .sort()
    .join(',');

  useEffect(() => {
    if (!socket) return;

    const junctionIds = junctionIdsKey
      ? junctionIdsKey.split(',')
      : [];

    const joinRooms = () => {
      socket.emit('traffic:list:join');

      junctionIds.forEach((id) => {
        socket.emit('traffic:join', id);
      });
    };

    const handleTrafficCreated = ({ traffic }: TrafficEvent) => {
      if (!traffic?.junction?._id) return;

      setItems((current) =>
        current.map((item) => {
          if (item.junction._id !== traffic.junction?._id) {
            return item;
          }

          return {
            ...item,
            vehicleCount: traffic.vehicleCount,
            averageSpeed: traffic.averageSpeed,
            congestionLevel: traffic.congestionLevel,
            predictionTime: traffic.predictionTime
          };
        })
      );
    };

    const handleTrafficUpdated = ({ traffic }: TrafficEvent) => {
      if (!traffic?.junction?._id) return;

      setItems((current) =>
        current.map((item) => {
          if (item.junction._id !== traffic.junction?._id) {
            return item;
          }

          if (
            item.predictionTime &&
            new Date(traffic.predictionTime).getTime() <
              new Date(item.predictionTime).getTime()
          ) {
            return item;
          }

          return {
            ...item,
            vehicleCount: traffic.vehicleCount,
            averageSpeed: traffic.averageSpeed,
            congestionLevel: traffic.congestionLevel,
            predictionTime: traffic.predictionTime
          };
        })
      );
    };

    const handleCongestionChanged = (data: CongestionEvent) => {
      setItems((current) =>
        current.map((item) =>
          item.junction._id === data.junctionId
            ? {
                ...item,
                vehicleCount: data.vehicleCount,
                congestionLevel: data.congestionLevel
              }
            : item
        )
      );
    };

    const handleTrafficDeleted = (_data: DeletedEvent) => {
      void loadData();
    };

    socket.on('connect', joinRooms);
    socket.on('traffic:created', handleTrafficCreated);
    socket.on('traffic:updated', handleTrafficUpdated);
    socket.on('traffic:congestionChanged', handleCongestionChanged);
    socket.on('traffic:deleted', handleTrafficDeleted);

    if (socket.connected) {
      joinRooms();
    }

    return () => {
      socket.off('connect', joinRooms);
      socket.off('traffic:created', handleTrafficCreated);
      socket.off('traffic:updated', handleTrafficUpdated);
      socket.off(
        'traffic:congestionChanged',
        handleCongestionChanged
      );
      socket.off('traffic:deleted', handleTrafficDeleted);

      if (socket.connected) {
        socket.emit('traffic:list:leave');

        junctionIds.forEach((id) => {
          socket.emit('traffic:leave', id);
        });
      }
    };
  }, [socket, junctionIdsKey, loadData]);

  if (loading) {
    return (
      <div className="map-loading">
        Loading junction monitoring data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="map-loading">
        {error}
        <button onClick={() => void loadData()}>
          Retry
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="map-loading">
        No junctions found in the database.
      </div>
    );
  }

  return (
    <div className="lane-grid">
      {items.map((item) => {
        const {
          junction,
          vehicleCount,
          averageSpeed,
          congestionLevel
        } = item;

        return (
          <div className="lane-card" key={junction._id}>
            <span>{junction.name}</span>

            <strong>{vehicleCount}</strong>

            <small>
              {junction.junctionId} · {averageSpeed} km/h average speed
            </small>

            <div className="progress">
              <i
                style={{
                  width: `${Math.min(100, vehicleCount * 2)}%`
                }}
              />
            </div>

            <small>
              Congestion: {congestionLevel.toUpperCase()}
            </small>

            <small>
              Junction: {junction.status.toUpperCase()} · Signal:{' '}
              {junction.signalStatus.toUpperCase()}
            </small>
          </div>
        );
      })}
    </div>
  );
}
