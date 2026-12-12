
import { useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import TrafficChart from '../../components/dashboard/TrafficChart';
import CongestionChart from '../../components/dashboard/CongestionChart';

import {
  predictionService,
  type Prediction,
  type PredictionLevel,
} from '../../services/predictionService';

import {
  aiService,
  type ForecastPayload,
} from '../../services/aiService';

import {
  junctionService,
  type Junction,
} from '../../services/junctionService';

const levelClass = (level: PredictionLevel) =>
  `prediction-badge ${level}`;

const getLocalDateTime = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

export default function CongestionPrediction() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [junction, setJunction] = useState('');
  const [forecastTime, setForecastTime] = useState(getLocalDateTime());

  const [vehicleCount, setVehicleCount] = useState('');
  const [averageSpeed, setAverageSpeed] = useState('');
  const [occupancy, setOccupancy] = useState('');
  const [previousTraffic, setPreviousTraffic] = useState('');
  const [capacity, setCapacity] = useState('');

  const [forecastResult, setForecastResult] = useState<{
    predictedVehicleCount: number;
    predictedOccupancy: number;
    predictedTraffic: PredictionLevel;
    model: string;
  } | null>(null);

  const loadData = async () => {
    try {
      setError('');

      const [predictionData, junctionData] = await Promise.all([
        predictionService.list({ page: 1, limit: 100 }),
        junctionService.list({ status: 'active', isActive: true }),
      ]);

      setPredictions(predictionData.predictions);
      setTotal(predictionData.pagination.total);
      setJunctions(junctionData);
    } catch (err) {
      console.error('Forecast page loading error:', err);
      setError('Unable to load prediction history or junctions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleForecast = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setForecastResult(null);

    if (!junction || !forecastTime) {
      setError('Please select a junction and forecast time.');
      return;
    }

    const values = [
      vehicleCount,
      averageSpeed,
      occupancy,
      previousTraffic,
      capacity,
    ].map(Number);

    if (
      values.some((value) => !Number.isFinite(value) || value < 0) ||
      Number(occupancy) > 100 ||
      Number(capacity) <= 0
    ) {
      setError('Please enter valid traffic values and a positive capacity.');
      return;
    }

    const selectedDate = new Date(forecastTime);

    if (Number.isNaN(selectedDate.getTime())) {
      setError('Please select a valid forecast date and time.');
      return;
    }

    const dayOfWeek = (selectedDate.getDay() + 6) % 7;

    const payload: ForecastPayload = {
      junction,
      hour: selectedDate.getHours(),
      day_of_week: dayOfWeek,
      is_weekend: dayOfWeek >= 5 ? 1 : 0,
      month: selectedDate.getMonth() + 1,
      vehicle_count: Number(vehicleCount),
      average_speed: Number(averageSpeed),
      occupancy: Number(occupancy),
      previous_traffic: Number(previousTraffic),
      capacity: Number(capacity),
    };

    try {
      setGenerating(true);

      const result = await aiService.forecastTraffic(payload);

      setForecastResult(result.forecast);
      setSuccess(result.message);

      await loadData();
    } catch (err) {
      console.error('Traffic forecasting error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate traffic forecast.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const highCount = predictions.filter(
    (item) => item.predictedTraffic === 'high'
  ).length;

  const mediumCount = predictions.filter(
    (item) => item.predictedTraffic === 'medium'
  ).length;

  const lowCount = predictions.filter(
    (item) => item.predictedTraffic === 'low'
  ).length;

  return (
    <>
      <PageHeader
        title="AI Congestion Prediction"
        subtitle="Generate traffic volume forecasts using the trained Random Forest model."
      />

      <div className="page-content">

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Generate Traffic Forecast</h3>
              <p>
                Select a junction and provide its current traffic readings.
              </p>
            </div>
          </div>

          <form onSubmit={handleForecast}>
            <div className="content-grid equal">

              <div>
                <label>Junction</label>
                <select
                  value={junction}
                  onChange={(e) => setJunction(e.target.value)}
                  required
                >
                  <option value="">Select junction</option>
                  {junctions.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} ({item.junctionId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Forecast Date and Time</label>
                <input
                  type="datetime-local"
                  value={forecastTime}
                  onChange={(e) => setForecastTime(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Current Vehicle Count</label>
                <input
                  type="number"
                  min="0"
                  value={vehicleCount}
                  onChange={(e) => setVehicleCount(e.target.value)}
                  placeholder="e.g. 45"
                  required
                />
              </div>

              <div>
                <label>Average Speed (km/h)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={averageSpeed}
                  onChange={(e) => setAverageSpeed(e.target.value)}
                  placeholder="e.g. 32"
                  required
                />
              </div>

              <div>
                <label>Current Occupancy (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={occupancy}
                  onChange={(e) => setOccupancy(e.target.value)}
                  placeholder="e.g. 55"
                  required
                />
              </div>

              <div>
                <label>Previous Traffic Count</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={previousTraffic}
                  onChange={(e) => setPreviousTraffic(e.target.value)}
                  placeholder="Previous observed count"
                  required
                />
              </div>

              <div>
                <label>Junction Capacity (vehicles)</label>
                <input
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 100"
                  required
                />
              </div>

            </div>

            <p className="form-hint">
              Enter actual traffic readings for the selected junction.
              Capacity is used to calculate predicted occupancy and traffic
              category; it is not a model input.
            </p>

            <button type="submit" disabled={generating}>
              {generating ? 'Generating Forecast...' : 'Generate AI Forecast'}
            </button>
          </form>

          {error && <div className="notice">{error}</div>}
          {success && <div className="notice">{success}</div>}

          {forecastResult && (
            <div className="content-grid equal">
              <div className="stat-card">
                <span>Predicted Vehicle Count</span>
                <h2>{forecastResult.predictedVehicleCount}</h2>
              </div>

              <div className="stat-card">
                <span>Predicted Occupancy</span>
                <h2>{forecastResult.predictedOccupancy}%</h2>
              </div>

              <div className="stat-card">
                <span>Predicted Traffic</span>
                <h2>
                  <span className={levelClass(forecastResult.predictedTraffic)}>
                    {forecastResult.predictedTraffic}
                  </span>
                </h2>
              </div>

              <div className="stat-card">
                <span>Prediction Model</span>
                <h2>{forecastResult.model}</h2>
              </div>
            </div>
          )}
        </section>

        <div className="content-grid equal">
          <section className="panel">
            <div className="panel-heading">
              <h3>Traffic Volume Trend</h3>
            </div>
            <TrafficChart />
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h3>Congestion by Junction</h3>
            </div>
            <CongestionChart />
          </section>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h3>Prediction Overview</h3>
          </div>

          {loading ? (
            <p>Loading prediction statistics...</p>
          ) : (
            <div className="content-grid equal">
              <div className="stat-card">
                <span>Total Predictions</span>
                <h2>{total}</h2>
              </div>

              <div className="stat-card">
                <span>High Traffic</span>
                <h2>{highCount}</h2>
              </div>

              <div className="stat-card">
                <span>Medium Traffic</span>
                <h2>{mediumCount}</h2>
              </div>

              <div className="stat-card">
                <span>Low Traffic</span>
                <h2>{lowCount}</h2>
              </div>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Prediction History</h3>
          </div>

          {loading && <p>Loading prediction history...</p>}

          {!loading && predictions.length === 0 && (
            <p>No prediction records available yet.</p>
          )}

          {!loading && predictions.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Junction</th>
                    <th>Vehicles</th>
                    <th>Predicted Vehicles</th>
                    <th>Avg Speed</th>
                    <th>Predicted Traffic</th>
                    <th>Source</th>
                    <th>Forecast Status</th>
                    <th>Prediction Time</th>
                  </tr>
                </thead>

                <tbody>
                  {predictions.map((prediction) => (
                    <tr key={prediction._id}>
                      <td>{prediction.junction?.name ?? 'Unknown junction'}</td>
                      <td>{prediction.vehicleCount}</td>
                      <td>
                        {prediction.predictedVehicleCount ?? '—'}
                      </td>
                      <td>{prediction.averageSpeed}</td>
                      <td>
                        <span className={levelClass(prediction.predictedTraffic)}>
                          {prediction.predictedTraffic}
                        </span>
                      </td>
                      <td>{prediction.source ?? 'Unknown'}</td>
                      <td>{prediction.forecastStatus ?? '—'}</td>
                      <td>
                        {new Date(prediction.predictionTime).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </>
  );
}
