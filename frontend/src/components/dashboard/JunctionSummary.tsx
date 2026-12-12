import { useEffect, useState } from 'react';
import { MapPin, ChevronRight } from 'lucide-react';
import { dashboardDataService } from '../../services/dashboardDataService';

interface JunctionSummaryItem {
  id: string;
  name: string;
  vehicles: number;
  status: 'online' | 'offline' | 'warning';
}

export default function JunctionSummary() {
  const [junctions, setJunctions] = useState<JunctionSummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchJunctions = async () => {
      try {
        const result = await dashboardDataService.getJunctionSummary();

        if (mounted) {
          setJunctions(result);
        }
      } catch (err) {
        console.error('Junction summary error:', err);

        if (mounted) {
          setError('Unable to load junction data.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchJunctions();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <div className="junction-list">Loading junctions...</div>;
  }

  if (error) {
    return <div className="junction-list notice">{error}</div>;
  }

  if (junctions.length === 0) {
    return <div className="junction-list">No junctions available.</div>;
  }

  return (
    <div className="junction-list">
      {junctions.map((junction) => (
        <div className="junction-row" key={junction.id}>
          <div className="junction-pin">
            <MapPin size={16} />
          </div>

          <div className="junction-name">
            <strong>{junction.name}</strong>
            <small>{junction.id}</small>
          </div>

          <div className="junction-count">
            {junction.vehicles} <small>vehicles</small>
          </div>

          <span className={`status-dot ${junction.status}`} />

          <ChevronRight size={15} />
        </div>
      ))}
    </div>
  );
}