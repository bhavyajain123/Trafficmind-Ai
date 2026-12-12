
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

import {
  dashboardDataService,
  type TrafficVolumePoint,
} from '../../services/dashboardDataService';

interface TrafficChartProps {
  startDate?: string;
  endDate?: string;
}

export default function TrafficChart({
  startDate,
  endDate,
}: TrafficChartProps) {
  const [data, setData] = useState<TrafficVolumePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchTrafficVolume = async () => {
      try {
        setLoading(true);
        setError('');

        const result = await dashboardDataService.getTrafficVolumeData({
          startDate,
          endDate,
        });

        if (mounted) {
          setData(result);
        }
      } catch (err) {
        console.error('Traffic chart error:', err);

        if (mounted) {
          setError('Unable to load traffic volume data.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchTrafficVolume();

    return () => {
      mounted = false;
    };
  }, [startDate, endDate]);

  if (loading) {
    return <div className="chart-wrap">Loading traffic data...</div>;
  }

  if (error) {
    return <div className="chart-wrap notice">{error}</div>;
  }

  if (data.length === 0) {
    return <div className="chart-wrap">No historical traffic records available.</div>;
  }

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        <span>
          <i className="legend-cyan" /> Vehicle volume
        </span>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#203247"
            strokeDasharray="3 5"
            vertical={false}
          />

          <XAxis
            dataKey="time"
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
              color: '#e7eef8',
            }}
          />

          <Area
            type="monotone"
            dataKey="vehicles"
            name="Vehicles"
            stroke="#38bdf8"
            fill="url(#trafficFill)"
            strokeWidth={2.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
