
import {useEffect, useState} from 'react';
import {TrafficCone} from 'lucide-react';
import {api} from '../../services/api';

interface Signal {
  _id: string;
  signalId: string;
  name: string;
  junction?: {
    name?: string;
    junctionId?: string;
  };
  status: string;
  timing: {
    red: number;
    yellow: number;
    green: number;
  };
  currentPhase: string;
  isActive: boolean;
}

export default function SignalStatusCard() {
  const [signal, setSignal] = useState<Signal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSignal = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/signals');
        const signals: Signal[] = response.data.signals || [];

        const activeSignal = signals.find((item) => item.isActive);
        setSignal(activeSignal || signals[0] || null);
      } catch (err) {
        console.error('Failed to fetch signal:', err);
        setError('Unable to load signal information.');
      } finally {
        setLoading(false);
      }
    };

    fetchSignal();
  }, []);

  if (loading) {
    return <div className="signal-mini">Loading signal information...</div>;
  }

  if (error) {
    return <div className="signal-mini">{error}</div>;
  }

  if (!signal) {
    return <div className="signal-mini">No signal records available.</div>;
  }

  const phase = signal.currentPhase?.toLowerCase();
  const phaseDuration =
    signal.timing?.[phase as keyof Signal['timing']];

  return (
    <div className="signal-mini">
      <div className="signal-light">
        <i className={phase === 'red' ? 'red' : ''} />
        <i className={phase === 'yellow' ? 'yellow' : ''} />
        <i className={phase === 'green' ? 'green' : ''} />
      </div>

      <div>
        <strong>{signal.name}</strong>

        <p>
          {signal.junction?.name || 'Junction unavailable'}
          {' · '}
          {signal.currentPhase || 'Phase unavailable'}
        </p>

        <small>
          Status: <b>{signal.status}</b>
          {' · '}
          {signal.isActive ? 'Active' : 'Inactive'}
        </small>

        {typeof phaseDuration === 'number' && (
          <small>
            <br />
            Phase duration: <b>{phaseDuration} seconds</b>
          </small>
        )}
      </div>

      <TrafficCone size={20} />
    </div>
  );
}
