
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

import {
  dashboardDataService,
  type JunctionCongestion,
} from '../../services/dashboardDataService';

export default function CongestionChart() {
  const [data, setData] = useState<JunctionCongestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchCongestion = async () => {
      try {
        const result = await dashboardDataService.getCongestionData();

        if (mounted) {
          setData(result);
        }
      } catch (err) {
        console.error('Congestion chart error:', err);

        if (mounted) {
          setError('Unable to load junction congestion data.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchCongestion();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <div className="chart-wrap">Loading congestion data...</div>;
  }

  if (error) {
    return <div className="chart-wrap notice">{error}</div>;
  }

  if (data.length === 0) {
    return <div className="chart-wrap">No traffic records available.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid
          stroke="#203247"
          vertical={false}
          strokeDasharray="3 5"
        />
        <XAxis
          dataKey="name"
          stroke="#71869d"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#71869d"
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            background: '#102238',
            border: '1px solid #29415a',
            borderRadius: 12,
          }}
        />
        <Bar
          dataKey="vehicles"
          name="Vehicles"
          fill="#38bdf8"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
