import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { dashboardDataService } from '../../services/dashboardDataService';

interface MapJunction {
  id: string;
  name: string;
  vehicles: number;
  latitude?: number;
  longitude?: number;
  status: 'online' | 'offline' | 'warning';
}

const defaultCenter: [number, number] = [28.6692, 77.405];

const getColor = (status: string) =>
  status === 'warning'
    ? '#fb7185'
    : status === 'offline'
      ? '#94a3b8'
      : '#34d399';

export default function TrafficMap() {
  const [junctions, setJunctions] = useState<MapJunction[]>([]);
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
        console.error('Traffic map error:', err);

        if (mounted) {
          setError('Unable to load junction locations.');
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

  const mappedJunctions = junctions.filter(
    (junction) =>
      typeof junction.latitude === 'number' &&
      typeof junction.longitude === 'number' &&
      Number.isFinite(junction.latitude) &&
      Number.isFinite(junction.longitude)
  );

  const center: [number, number] =
    mappedJunctions.length > 0
      ? [mappedJunctions[0].latitude!, mappedJunctions[0].longitude!]
      : defaultCenter;

  return (
    <div className="map-panel real-map-panel">
      {loading ? (
        <div className="map-loading">Loading junction locations...</div>
      ) : error ? (
        <div className="map-loading">{error}</div>
      ) : (
        <>
          <MapContainer
            center={center}
            zoom={12}
            scrollWheelZoom
            zoomControl={false}
            className="leaflet-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ZoomControl position="bottomright" />

            {mappedJunctions.map((junction) => (
              <CircleMarker
                key={junction.id}
                center={[junction.latitude!, junction.longitude!]}
                radius={10}
                pathOptions={{
                  color: '#e2f7ff',
                  weight: 2,
                  fillColor: getColor(junction.status),
                  fillOpacity: 0.95,
                }}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{junction.name}</strong>
                    <span>{junction.id}</span>
                    <span>{junction.vehicles} vehicles observed</span>
                    <span>Status: {junction.status.toUpperCase()}</span>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>

          <div className="map-legend leaflet-legend">
            <span><i className="legend-green" /> Online</span>
            <span><i className="legend-red" /> Attention</span>
            <span><i className="legend-cyan" /> Junction locations</span>
          </div>

          <div className="map-watermark">
            OPENSTREETMAP · LIVE JUNCTION DATA
          </div>

          {mappedJunctions.length === 0 && (
            <div className="map-loading">
              No junction coordinates available in the database.
            </div>
          )}
        </>
      )}
    </div>
  );
}