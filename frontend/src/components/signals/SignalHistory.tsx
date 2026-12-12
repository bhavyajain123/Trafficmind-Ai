
import { useEffect, useState } from 'react';

import {
  aiService,
  type AdaptiveSignalHistoryRecord,
} from '../../services/aiService';

export default function SignalHistory() {
  const [history, setHistory] = useState<AdaptiveSignalHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await aiService.getSignalHistory(1, 50);

        if (active && response.success) {
          setHistory(response.history);
        }
      } catch (err: unknown) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load signal history'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => {
      active = false;
    };
  }, []);

  const formatTime = (date: string) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const entries = history.flatMap((record) =>
    record.approaches.map((approach, index) => ({
      id: `${record._id}-${index}`,
      time: formatTime(record.createdAt),
      junction: record.junctionName,
      phase: approach.name,
      duration: `${approach.green_seconds} sec`,
      mode: record.mode === 'simulated_adaptive'
        ? 'Adaptive (Simulation)'
        : record.mode,
    }))
  );

  return (
    <div className="table-wrap">
      {loading ? (
        <p style={{ textAlign: 'center', padding: 20 }}>
          Loading signal history...
        </p>
      ) : error ? (
        <div
          role="alert"
          style={{
            padding: 12,
            color: '#dc2626',
            background: 'rgba(220, 38, 38, 0.08)',
            borderRadius: 8,
          }}
        >
          {error}
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Junction</th>
              <th>Phase</th>
              <th>Duration</th>
              <th>Mode</th>
            </tr>
          </thead>

          <tbody>
            {entries.length > 0 ? (
              entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.time}</td>
                  <td>{entry.junction}</td>
                  <td>{entry.phase}</td>
                  <td>{entry.duration}</td>
                  <td>{entry.mode}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center' }}>
                  No signal recommendations generated yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
