
import { useEffect, useState } from 'react';
import {
  junctionService,
  type Junction
} from '../../services/junctionService';
import {
  Upload,
  Brain,
  RefreshCw,
  AlertCircle,
  Car,
  Activity,
  Gauge
} from 'lucide-react';


import { useSignalStore } from '../../store/signalStore';
import PageHeader from '../../components/common/PageHeader';
import TrafficMap from '../../components/maps/TrafficMap';
import LaneMonitor from '../../components/traffic/LaneMonitor';
import TrafficVideoPlayer from '../../components/traffic/TrafficVideoPlayer';
import {
  aiService,
  type DensityResult,
  type VehicleDetection,
  type TrackedVehicle,
  type ForecastResponse,
  type PedestrianDetectionResponse,
  type PedestrianDetection,
} from '../../services/aiService';

import { trafficService } from '../../services/trafficService';
import LiveJunctionPanel from '../../components/traffic/LiveJunctionPanel';

export default function LiveTraffic() {
const {
  approach,
  setApproach,
  saveApproachData,
  clearApproachData,
} = useSignalStore();
const [junctions, setJunctions] = useState<Junction[]>([]);
const [selectedJunction, setSelectedJunction] = useState('');
const [junctionLoading, setJunctionLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detectionCount, setDetectionCount] = useState<number | null>(null);
  const [density, setDensity] = useState<DensityResult | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
const [forecastMessage, setForecastMessage] = useState('');
const [forecastLoading, setForecastLoading] = useState(false);
  const [health, setHealth] = useState('');
const [detections, setDetections] = useState<VehicleDetection[]>([]);
const [trackedVehicles, setTrackedVehicles] = useState<TrackedVehicle[]>([]);
const [pedestrianCount, setPedestrianCount] = useState<number | null>(null);
const [pedestrianDetections, setPedestrianDetections] = useState<PedestrianDetection[]>([]);

const [imageDimensions, setImageDimensions] = useState({
  width: 0,
  height: 0
});

useEffect(() => {
  const loadJunctions = async () => {
    try {
      const data = await junctionService.list({
        status: 'active',
        isActive: true
      });

      setJunctions(data);

      if (data.length > 0) {
        setSelectedJunction(data[0]._id);
      }
    } catch (error) {
      console.error('Failed to load junctions:', error);
      setError('Unable to load active junctions.');
    } finally {
      setJunctionLoading(false);
    }
  };

  void loadJunctions();
}, []);

  const handleFileChange = (selectedFile?: File) => {
    if (!selectedFile) return;

    if (!['image/jpeg', 'image/png'].includes(selectedFile.type)) {
      setError('Please upload a JPG or PNG image.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10 MB.');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError('');
    setDensity(null);
    setDetectionCount(null);
    setDetections([]);
    setTrackedVehicles([]);
    setPedestrianCount(null);
setPedestrianDetections([]);
clearApproachData(approach);

setImageDimensions({ width: 0, height: 0 });
  };

  const runAnalysis = async () => {
    if (!file) {
      setError('Please select a traffic image first.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setDensity(null);

      const healthResult = await aiService.health();
      if (!healthResult.success) {
        throw new Error('AI service is unavailable.');
      }
      setHealth('Connected');

      const detectionResult = await aiService.detectVehicles(file);
console.log(
  'FULL VEHICLE DETECTION RESULT:',
  JSON.stringify(detectionResult.result, null, 2)
);
      const detections = detectionResult.result?.detections;

      if (!Array.isArray(detections)) {
        throw new Error('Detection response does not contain valid detections.');
      }
setDetectionCount(detections.length);
setDetections(detections);

try {
  const pedestrianResult = await aiService.detectPedestrians(file);

  const pedestrianData = pedestrianResult.result;

  setPedestrianCount(
    pedestrianData.total_pedestrians ??
    pedestrianData.summary?.total_pedestrians ??
    0
  );

  setPedestrianDetections(
    pedestrianData.detections ??
    pedestrianData.summary?.detections ??
    []
  );
} catch (pedestrianError) {
  console.error('Pedestrian detection failed:', pedestrianError);
  setPedestrianCount(null);
  setPedestrianDetections([]);
}



const trackingResult = await aiService.trackVehicles(detections);

console.log('TRACKING API RESULT:', trackingResult.result);

setTrackedVehicles(
  trackingResult.result.tracked_detections
);


const densityResult = await aiService.analyzeDensity(
  detections,
  40,
  1
);

      console.log('DENSITY API RESULT:', densityResult.result);

setDensity(densityResult.result);


setForecast(null);
setForecastMessage('');

if (!selectedJunction) {
  setForecastMessage('Please select an active junction.');
} else {
  try {
    setForecastLoading(true);

   const history = await trafficService.listByJunction(selectedJunction);

let averageSpeed: number | null = null;
let previousTraffic: number | null = null;

if (Array.isArray(history) && history.length > 0) {
  const latestTraffic = history.reduce((latest, record) =>
    new Date(record.predictionTime).getTime() >
    new Date(latest.predictionTime).getTime()
      ? record
      : latest
  );

  if (latestTraffic.averageSpeed != null) {
    const speed = Number(latestTraffic.averageSpeed);
    if (Number.isFinite(speed) && speed >= 0) {
      averageSpeed = speed;
    }
  }

  if (latestTraffic.vehicleCount != null) {
    const count = Number(latestTraffic.vehicleCount);
    if (Number.isFinite(count) && count >= 0) {
      previousTraffic = count;
    }
  }
}

const occupancy = Number(
  densityResult.result.occupancy.occupancy_percent
);
const capacity = Number(
  densityResult.result.occupancy.capacity_units
);

if (
  !Number.isFinite(occupancy) ||
  !Number.isFinite(capacity) ||
  capacity <= 0
) {
  throw new Error('Required density or capacity data is invalid.');
}

const now = new Date();

const forecastResult = await aiService.forecastTraffic({
  junction: selectedJunction,
  hour: now.getHours(),
  day_of_week: now.getDay(),
  is_weekend: now.getDay() === 0 || now.getDay() === 6 ? 1 : 0,
  month: now.getMonth() + 1,
  vehicle_count: densityResult.result.vehicle_count,
  average_speed: averageSpeed,
  occupancy,
  previous_traffic: previousTraffic,
  capacity
});

setForecast(forecastResult);

setForecastMessage(
  averageSpeed === null || previousTraffic === null
    ? 'Forecast generated. Some missing inputs were imputed by the ML model.'
    : 'Random Forest forecast generated successfully.'
);
  } catch (forecastError) {
    console.error('Traffic forecasting failed:', forecastError);

    setForecastMessage(
      forecastError instanceof Error
        ? forecastError.message
        : 'Unable to generate traffic forecast.'
    );
  } finally {
    setForecastLoading(false);
  }
}

saveApproachData(approach, detections);



    } catch (err: unknown) {
      console.error('Traffic AI analysis failed:', err);

      const message =
        err instanceof Error
          ? err.message
          : 'Unable to complete traffic analysis.';

      setError(message);
      setHealth('');
    } finally {
      setLoading(false);
    }
  };

const congestionLevel = density?.congestion_level ?? 'Not available';

const occupancy = density?.occupancy?.occupancy_percent ?? null;

const recommendation =
  density?.recommendation ?? 'No recommendation available';
const vehicleStats = detections.reduce(
  (stats, vehicle) => {
    const type = vehicle.vehicle_type.toLowerCase();

    stats[type] = (stats[type] || 0) + 1;

    if (vehicle.confidence >= 0.7) {
      stats.high++;
    } else if (vehicle.confidence >= 0.5) {
      stats.medium++;
    } else {
      stats.low++;
    }

    return stats;
  },
  {
    car: 0,
    motorcycle: 0,
    bus: 0,
    truck: 0,
    bicycle: 0,
    high: 0,
    medium: 0,
    low: 0
  } as Record<string, number>
);

const averageConfidence =
  detections.length > 0
    ? (
        detections.reduce(
          (total, vehicle) => total + vehicle.confidence,
          0
        ) / detections.length
      ) * 100
    : 0;


  return (
    <>
      <PageHeader
        title="Live Traffic Monitoring"
        subtitle="Monitor lane-level traffic, vehicle volume and congestion signals."
      />

      <div className="page-content">
        <LiveJunctionPanel focus="overview" />
        <div className="content-grid wide-left">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Traffic network map</h3>
                <p>Illustrative junction locations</p>
              </div>
            </div>
            <TrafficMap />
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h3>Lane monitor</h3>
            </div>
            <LaneMonitor />
          </section>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>AI Traffic Analysis</h3>
              <p>Upload a traffic image for vehicle detection and density analysis.</p>
              <div style={{ marginTop: 15 }}>
  <label htmlFor="signal-approach">
<div style={{ marginTop: 15 }}>
  <label htmlFor="junction-select">
    <strong>Select Junction</strong>
  </label>

  <select
    id="junction-select"
    value={selectedJunction}
    onChange={(event) => setSelectedJunction(event.target.value)}
    disabled={junctionLoading || junctions.length === 0}
    style={{
      display: 'block',
      marginTop: 8,
      padding: 10,
      width: '100%',
      maxWidth: 300,
      borderRadius: 8
    }}
  >
    {junctionLoading ? (
      <option value="">Loading junctions...</option>
    ) : junctions.length === 0 ? (
      <option value="">No active junction available</option>
    ) : (
      junctions.map((item) => (
        <option key={item._id} value={item._id}>
          {item.junctionId} - {item.name}
        </option>
      ))
    )}
  </select>
</div>
    <strong>Select traffic approach</strong>
  </label>

  <select
    id="signal-approach"
    value={approach}
    onChange={(event) =>
      setApproach(event.target.value as 'north_south' | 'east_west')
    }
    style={{
      display: 'block',
      marginTop: 8,
      padding: 10,
      width: '100%',
      maxWidth: 300,
      borderRadius: 8,
    }}
  >
    <option value="north_south">North / South</option>
    <option value="east_west">East / West</option>
  </select>
</div>
            </div>

            <span className="video-tag">
              <Brain size={14} />
              AI Powered
            </span>
          </div>

          <div className="page-content">
            <label
              htmlFor="traffic-image"
              className="video-placeholder"
              style={{ cursor: 'pointer', minHeight: 180 }}
            >
              <Upload size={32} />
              <strong>Upload Traffic Image</strong>
              <span>Choose a JPG or PNG image (maximum 10 MB)</span>
              <input
                id="traffic-image"
                type="file"
                accept="image/jpeg,image/png"
                hidden
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0])
                }
              />
            </label>

           
{preview && (
  <div style={{ marginTop: 16 }}>
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 900,
        margin: '0 auto',
        lineHeight: 0
      }}
    >
      <img
        src={preview}
        alt="Traffic vehicle detection"
        onLoad={(event) => {
          setImageDimensions({
            width: event.currentTarget.naturalWidth,
            height: event.currentTarget.naturalHeight
          });
        }}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          borderRadius: 10
        }}
      />

      {imageDimensions.width > 0 &&
        detections.map((vehicle, index) => {
          const [x1, y1, x2, y2] = vehicle.bbox;

          const left = (x1 / imageDimensions.width) * 100;
          const top = (y1 / imageDimensions.height) * 100;
          const width = ((x2 - x1) / imageDimensions.width) * 100;
          const height = ((y2 - y1) / imageDimensions.height) * 100;

          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: `${left}%`,
                top: `${top}%`,
                width: `${width}%`,
                height: `${height}%`,
                border: '2px solid #22c55e',
                boxSizing: 'border-box',
                pointerEvents: 'none'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: -2,
                  top: -23,
                  background: '#16a34a',
                  color: '#ffffff',
                  padding: '3px 6px',
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  borderRadius: 3,
                  lineHeight: '16px'
                }}
              >
                {vehicle.vehicle_type.toUpperCase()} {(vehicle.confidence * 100).toFixed(1)}%
{trackedVehicles[index]?.track_id !== undefined
  ? ` | ID: ${trackedVehicles[index].track_id}`
  : ''}
              </span>
            </div>
          );
        })}
        {imageDimensions.width > 0 &&
  pedestrianDetections.map((person, index) => {
    const [x1, y1, x2, y2] = person.bbox;

    const left = (x1 / imageDimensions.width) * 100;
    const top = (y1 / imageDimensions.height) * 100;
    const width = ((x2 - x1) / imageDimensions.width) * 100;
    const height = ((y2 - y1) / imageDimensions.height) * 100;

    return (
      <div
        key={`pedestrian-${index}`}
        style={{
          position: 'absolute',
          left: `${left}%`,
          top: `${top}%`,
          width: `${width}%`,
          height: `${height}%`,
          border: '2px solid #3b82f6',
          boxSizing: 'border-box',
          pointerEvents: 'none'
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: -2,
            top: -23,
            background: '#2563eb',
            color: '#ffffff',
            padding: '3px 6px',
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            borderRadius: 3,
            lineHeight: '16px'
          }}
        >
          PERSON {(person.confidence * 100).toFixed(1)}%
        </span>
      </div>
    );
  })}
    </div>

    <p style={{ marginTop: 12 }}>
      {file?.name}
    </p>

    {detections.length > 0 && (
      <p style={{ color: '#22c55e', fontWeight: 600 }}>
        <span>{detections.length} vehicles highlighted by AI</span>
      </p>
    )}
  </div>
)}


            {error && (
              <div className="video-placeholder" style={{ marginTop: 16 }}>
                <AlertCircle size={22} />
                <strong>Analysis Error</strong>
                <span>{error}</span>
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                onClick={runAnalysis}
                disabled={!file || loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="spin" />
                    Analyzing Traffic...
                  </>
                ) : (
                  <>
                    <Brain size={16} />
                    Analyze Traffic
                  </>
                )}
              </button>
            </div>


            {(forecastLoading || forecastMessage || forecast) && (
              <div className="video-placeholder" style={{ marginTop: 24 }}>
                <div className="panel-heading">
                  <div>
                    <h3>ML Traffic Forecast</h3>
                    <p>Prediction generated using the Random Forest model.</p>
                  </div>
                  <Brain size={22} />
                </div>

                {forecastLoading && (
                  <p>
                    <RefreshCw size={15} className="spin" /> Generating ML forecast...
                  </p>
                )}

                {forecastMessage && (
                  <p style={{ marginTop: 10 }}>
                    {forecastMessage}
                  </p>
                )}

                {forecast && (
                  <>
                    <div className="content-grid" style={{ marginTop: 16 }}>
                      <div>
                        <strong>Predicted Vehicles</strong>
                        <h2>{forecast.forecast.predictedVehicleCount}</h2>
                      </div>

                      <div>
                        <strong>Predicted Occupancy</strong>
                        <h2>{forecast.forecast.predictedOccupancy}%</h2>
                      </div>

                      <div>
                        <strong>Predicted Congestion</strong>
                        <h2>{forecast.forecast.predictedTraffic.toUpperCase()}</h2>
                      </div>
                    </div>

                    <p style={{ marginTop: 12 }}>
                      Model: <strong>{forecast.forecast.model}</strong>
                    </p>
                  </>
                )}
              </div>
            )}


            {health && (
              <p style={{ marginTop: 12 }}>
                AI Service: <strong>{health}</strong>
              </p>
            )}

            {detectionCount !== null && density && (
              <div style={{ marginTop: 24 }}>
                <div className="panel-heading">
                  <div>
                    <h3>AI Analysis Results</h3>
                    <p>Results generated from the uploaded traffic image.</p>
                  </div>
                </div>

                <div className="content-grid">
                  <div className="video-placeholder">
                    <Car size={26} />
                    <strong>Detected Vehicles</strong>
                    <h2>{detectionCount}</h2>
                  </div>

                  <div className="video-placeholder">
                    <Gauge size={26} />
                    <strong>Traffic Occupancy</strong>
                    <h2>
                      {occupancy !== null ? `${occupancy}%` : 'N/A'}
                    </h2>
                  </div>

                  <div className="video-placeholder">
                    <Activity size={26} />
                    <strong>Congestion Level</strong>
                    <h2>{congestionLevel}</h2>
                  </div>
                </div>
                {/* Vehicle-wise Analytics */}
<div style={{ marginTop: 24 }}>
  <div className="panel-heading">
    <div>
      <h3>Vehicle-wise Analytics</h3>
      <p>Vehicle classification generated by the AI detection model.</p>
    </div>
  </div>

  <div className="content-grid">
    {[
      { name: 'Cars', count: vehicleStats.car },
      { name: 'Motorcycles', count: vehicleStats.motorcycle },
      { name: 'Buses', count: vehicleStats.bus },
      { name: 'Trucks', count: vehicleStats.truck },
      { name: 'Bicycles', count: vehicleStats.bicycle }
    ].map((item) => (
      <div className="video-placeholder" key={item.name}>
        <Car size={24} />
        <strong>{item.name}</strong>
        <h2>{item.count}</h2>
      </div>
    ))}
  </div>

  <div className="content-grid" style={{ marginTop: 16 }}>
    <div className="video-placeholder">
      <Activity size={24} />
      <strong>Average Detection Confidence</strong>
      <h2>{averageConfidence.toFixed(2)}%</h2>
    </div>

    <div className="video-placeholder">
      <strong>High Confidence (70%+)</strong>
      <h2>{vehicleStats.high}</h2>
    </div>

    <div className="video-placeholder">
      <strong>Medium Confidence (50–69.9%)</strong>
      <h2>{vehicleStats.medium}</h2>
    </div>

    <div className="video-placeholder">
      <strong>Low Confidence (Below 50%)</strong>
      <h2>{vehicleStats.low}</h2>
    </div>
  </div>
</div>

                <div className="video-placeholder" style={{ marginTop: 16 }}>
                  <strong>AI Recommendation</strong>
                  <span>{recommendation}</span>
                </div>
                <div className="video-placeholder">
  <Car size={26} />
  <strong>Estimated Queue</strong>
  <h2>{density.queue.estimated_queue_vehicles} Vehicles</h2>
</div>

                

                <p style={{ marginTop: 12, fontSize: 12 }}>
                  Testing configuration: Capacity 40 vehicles, 1 lane.
                  Configure actual junction capacity before operational use.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Camera feed</h3>
              <p>Connect an authorized stream for real-time inference.</p>
            </div>
          </div>
          <TrafficVideoPlayer />
        </section>
      </div>
    </>
  );
}
