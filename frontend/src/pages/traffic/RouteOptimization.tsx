
import {useEffect, useState} from 'react';
import { Route, MapPin, Clock, Gauge, AlertTriangle, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import {junctionService, type Junction} from '../../services/junctionService';
import {
  routeOptimizationService,
  type RouteOptimizationResult,
  type OptimizedRoute,
} from '../../services/routeOptimizationService';
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  ZoomControl,
  useMap,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';



interface RouteMapProps {
  result: RouteOptimizationResult;
  selectedRouteId: number | null;
  onSelectRoute: (routeId: number) => void;
}

function RouteMap({
  result,
  selectedRouteId,
  onSelectRoute,
}: RouteMapProps) {
  const map = useMap();

  const allRoutes = [
    ...result.optimization.alternativeRoutes,
    ...(result.optimization.bestRoute
      ? [result.optimization.bestRoute]
      : []),
  ];

  const allCoordinates = allRoutes.flatMap((route) =>
    route.geometry.coordinates.map(
      ([longitude, latitude]) =>
        [latitude, longitude] as [number, number]
    )
  );

  useEffect(() => {
    if (allCoordinates.length > 1) {
      map.fitBounds(allCoordinates, {
        padding: [40, 40],
        maxZoom: 15,
      });
    }
  }, [map, result]);

  return (
    <>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <ZoomControl position="bottomright" />

      {allRoutes.map((route) => {
        const isSelected = route.routeId === selectedRouteId;

        return (
          <Polyline
            key={route.routeId}
            positions={route.geometry.coordinates.map(
              ([lng, lat]) => [lat, lng] as [number, number]
            )}
            pathOptions={{
              color: isSelected ? '#22c55e' : '#38bdf8',
              weight: isSelected ? 8 : 5,
              opacity: isSelected ? 1 : 0.75,
            }}
            eventHandlers={{
              click: () => onSelectRoute(route.routeId),
            }}
          >
            <Popup>
              <strong>
                {isSelected ? 'Selected Route' : `Route ${route.routeId}`}
              </strong>
              <br />
              {route.distanceKm} km · {route.durationMinutes} min
              <br />
              Click to select this route.
            </Popup>
          </Polyline>
        );
      })}

      <CircleMarker
        center={[result.source.latitude, result.source.longitude]}
        radius={9}
        pathOptions={{
          color: '#ffffff',
          weight: 2,
          fillColor: '#22c55e',
          fillOpacity: 1,
        }}
      >
        <Popup>
          <strong>Source</strong>
          <br />
          {result.source.name}
        </Popup>
      </CircleMarker>

      <CircleMarker
        center={[
          result.destination.latitude,
          result.destination.longitude,
        ]}
        radius={9}
        pathOptions={{
          color: '#ffffff',
          weight: 2,
          fillColor: '#ef4444',
          fillOpacity: 1,
        }}
      >
        <Popup>
          <strong>Destination</strong>
          <br />
          {result.destination.name}
        </Popup>
      </CircleMarker>
    </>
  );
}


export default function RouteOptimization() {
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [result, setResult] = useState<RouteOptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingJunctions, setLoadingJunctions] = useState(true);
  const [error, setError] = useState('');
const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);


  const loadJunctions = async () => {
    setLoadingJunctions(true);
    try {
      const data = await junctionService.list();
      const active = data.filter(
        (junction) => junction.status === 'active' && junction.isActive
      );
      setJunctions(active);
    } catch (err) {
      console.error('Junction loading error:', err);
      setError('Unable to load active junctions.');
    } finally {
      setLoadingJunctions(false);
    }
  };

  useEffect(() => {
    loadJunctions();
  }, []);

  const handleOptimize = async () => {
    if (!source || !destination) {
      setError('Please select both source and destination junctions.');
      return;
    }

    if (source === destination) {
      setError('Source and destination must be different.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await routeOptimizationService.optimize({
        sourceJunctionId: source,
        destinationJunctionId: destination,
      });
      setResult(data);
setSelectedRouteId(
  data.optimization.bestRoute?.routeId ?? null
);
    } catch (err: any) {
      console.error('Route optimization error:', err);
      setError(
        err.response?.data?.message ||
        'Route optimization failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return `${hours} hr ${remaining} min`;
  };

  const renderRoute = (
    route: OptimizedRoute,
    isBest = false
  ) => (
    <div className="panel" key={route.routeId}>
      <div className="panel-heading">
        <div>
          <h3>
            {isBest ? 'Recommended Route' : `Alternative Route ${route.routeId}`}
          </h3>
          <p>
            Route #{route.routeId}
            {isBest ? ' · Lowest optimization score' : ''}
          </p>
        </div>
        {isBest && <span className="badge badge-success">Best Route</span>}
      </div>

      <div className="content-grid equal">
        <div>
          <MapPin size={17} />
          <strong>{route.distanceKm} km</strong>
          <p>Distance</p>
        </div>
        <div>
          <Clock size={17} />
          <strong>{formatDuration(route.durationMinutes)}</strong>
          <p>Estimated duration</p>
        </div>
        <div>
          <Gauge size={17} />
          <strong>{route.optimizationScore.toFixed(2)}</strong>
          <p>Optimization score</p>
        </div>
      </div>

      <div className="panel-heading">
        <h4>Traffic conditions</h4>
      </div>

      {route.trafficDetails.length === 0 ? (
        <p className="notice">No nearby junction traffic readings available.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Junction</th>
                <th>Congestion</th>
                <th>Average Speed</th>
              </tr>
            </thead>
            <tbody>
              {route.trafficDetails.map((item) => (
                <tr key={item.junctionId}>
                  <td>{item.junctionName}</td>
                  <td>{item.congestionLevel}</td>
                  <td>
                    {item.averageSpeed == null
                      ? 'Unavailable'
                      : `${item.averageSpeed} km/h`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    {route.closureWarnings.length > 0 && (
  <div className="notice">
    {}
  </div>
)}

{}
<button
  className="btn btn-secondary"
  type="button"
  onClick={() => setSelectedRouteId(route.routeId)}
  disabled={selectedRouteId === route.routeId}
>
  {selectedRouteId === route.routeId
    ? 'Currently Selected'
    : 'Select This Route'}
</button>

</div>
);

  return (
    <>
      <PageHeader
        title="Route Optimization"
        subtitle="Find the most efficient route using live traffic records and active road closures."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Plan your journey</h3>
              <p>Select two active junctions to calculate optimized routes.</p>
            </div>
            <Route size={24} />
          </div>

          {error && <div className="notice">{error}</div>}

          <div className="form-grid">
            <label>
              Source Junction
              <select
                value={source}
                onChange={(e) => {
                  setSource(e.target.value);
                  setResult(null);
                }}
                disabled={loadingJunctions}
              >
                <option value="">
                  {loadingJunctions ? 'Loading junctions...' : 'Select source'}
                </option>
                {junctions.map((junction) => (
                  <option key={junction._id} value={junction.junctionId}>
                    {junction.name} ({junction.junctionId})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Destination Junction
              <select
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setResult(null);
                }}
                disabled={loadingJunctions}
              >
                <option value="">Select destination</option>
                {junctions
                  .filter((junction) => junction.junctionId !== source)
                  .map((junction) => (
                    <option key={junction._id} value={junction.junctionId}>
                      {junction.name} ({junction.junctionId})
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="button-group">
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleOptimize}
              disabled={loading || loadingJunctions || junctions.length < 2}
            >
              {loading ? 'Optimizing...' : 'Optimize Route'}
            </button>

            <button
              className="btn btn-secondary"
              type="button"
              onClick={loadJunctions}
              disabled={loadingJunctions}
            >
              <RefreshCw size={16} /> Refresh Junctions
            </button>
          </div>

          {!loadingJunctions && junctions.length < 2 && (
            <p className="notice">
              At least two active junctions are required for route optimization.
            </p>
          )}
        </section>

        {loading && (
          <section className="panel">
            <p>Fetching routes and evaluating traffic conditions...</p>
          </section>
        )}

        {result && (
          <>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Optimization Summary</h3>
                  <p>
                    {result.source.name} → {result.destination.name}
                  </p>
                </div>
              </div>

              <div className="content-grid equal">
                <div>
                  <h2>{result.totalRoutes}</h2>
                  <p>Routes received</p>
                </div>
                <div>
                  <h2>{result.optimization.routesEvaluated}</h2>
                  <p>Routes evaluated</p>
                </div>
                <div>
                  <h2>{result.optimization.blockedRoutes}</h2>
                  <p>Blocked routes</p>
                </div>
              </div>

              <p className="notice">{result.optimization.message}</p>
            </section>

            <section className="panel">
  <div className="panel-heading">
    <div>
      <h3>Optimized Route Map</h3>
      <p>
        {result.source.name} to {result.destination.name}
      </p>
    </div>
  </div>

  <div
    style={{
      height: '420px',
      width: '100%',
      borderRadius: '12px',
      overflow: 'hidden',
    }}
  >
    <MapContainer
      center={[
        result.source.latitude,
        result.source.longitude,
      ]}
      zoom={12}
      scrollWheelZoom
      style={{ height: '100%', width: '100%' }}
    >
      <RouteMap
  result={result}
  selectedRouteId={selectedRouteId}
  onSelectRoute={setSelectedRouteId}
/>
    </MapContainer>
  </div>

  <div
    style={{
      display: 'flex',
      gap: '24px',
      flexWrap: 'wrap',
      marginTop: '16px',
    }}
  >
    <span>
      <span style={{ color: '#22c55e' }}>●</span>
      {' '}Recommended Route
    </span>

    <span>
      <span style={{ color: '#38bdf8' }}>●</span>
      {' '}Alternative Route
    </span>

    <span>
      <span style={{ color: '#ef4444' }}>●</span>
      {' '}Destination
    </span>
  </div>
</section>


{(() => {
  const selectedRoute = [
    ...result.optimization.alternativeRoutes,
    ...(result.optimization.bestRoute
      ? [result.optimization.bestRoute]
      : []),
  ].find((route) => route.routeId === selectedRouteId);

  if (!selectedRoute) return null;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Selected Route #{selectedRoute.routeId}</h3>
          <p>
            {selectedRoute.routeId ===
            result.optimization.bestRoute?.routeId
              ? 'Recommended route selected'
              : 'Alternative route selected'}
          </p>
        </div>
        <span className="badge badge-success">Selected</span>
      </div>

      <div className="content-grid equal">
        <div>
          <h2>{selectedRoute.distanceKm} km</h2>
          <p>Distance</p>
        </div>
        <div>
          <h2>{formatDuration(selectedRoute.durationMinutes)}</h2>
          <p>Estimated duration</p>
        </div>
        <div>
          <h2>{selectedRoute.optimizationScore.toFixed(2)}</h2>
          <p>Optimization score</p>
        </div>
      </div>

      <button
        className="btn btn-secondary"
        type="button"
        onClick={() =>
          setSelectedRouteId(
            result.optimization.bestRoute?.routeId ?? null
          )
        }
        disabled={
          selectedRouteId ===
          result.optimization.bestRoute?.routeId
        }
      >
        Select Recommended Route
      </button>
    </section>
  );
})()}


            {result.optimization.bestRoute ? (
              <>
                {renderRoute(result.optimization.bestRoute, true)}

                {result.optimization.alternativeRoutes.length > 0 && (
                  <section>
                    <h3>Alternative Routes</h3>
                    {result.optimization.alternativeRoutes.map((route) =>
                      renderRoute(route)
                    )}
                  </section>
                )}
              </>
            ) : (
              <section className="panel">
                <AlertTriangle size={22} />
                <h3>No available route</h3>
                <p>
                  All evaluated routes intersect known active road closures.
                  Try another source or destination.
                </p>
              </section>
            )}
          </>
        )}
        
      </div>
    </>
  );
}
