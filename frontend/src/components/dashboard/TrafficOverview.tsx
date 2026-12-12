
import {useEffect, useState} from 'react';
import {CarFront, Gauge, GitFork, AlertTriangle} from 'lucide-react';
import StatCard from './StatCard';
import {
  dashboardDataService,
  type DashboardMetrics,
} from '../../services/dashboardDataService';

export default function TrafficOverview() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await dashboardDataService.getMetrics();

        if (mounted) {
          setMetrics(data);
        }
      } catch (err) {
        console.error('Dashboard metrics error:', err);

        if (mounted) {
          setError('Unable to load dashboard statistics.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchMetrics();

    return () => {
      mounted = false;
    };
  }, []);

  const formatValue = (value: number) =>
    value.toLocaleString('en-IN');

  return (
    <div className="stats-grid">
      <StatCard
        label="Vehicles detected"
        value={loading ? '...' : formatValue(metrics?.vehiclesDetected ?? 0)}
        change="—"
        note="latest recorded traffic"
        icon={<CarFront size={19} />}
        tone="cyan"
      />

      <StatCard
        label="Average speed"
        value={loading ? '...' : `${metrics?.averageSpeed ?? 0} km/h`}
        change="—"
        note="weighted average speed"
        icon={<Gauge size={19} />}
        tone="green"
      />

      <StatCard
        label="Active junctions"
        value={
          loading
            ? '...'
            : `${metrics?.activeJunctions ?? 0} / ${metrics?.totalJunctions ?? 0}`
        }
        change="—"
        note="currently active junctions"
        icon={<GitFork size={19} />}
        tone="purple"
      />

      <StatCard
        label="High congestion junctions"
        value={loading ? '...' : formatValue(metrics?.highCongestionJunctions ?? 0)}
        change="—"
        note="based on latest traffic records"
        icon={<AlertTriangle size={19} />}
        tone="amber"
      />

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
