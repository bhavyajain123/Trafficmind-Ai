
import { useState, type FormEvent } from 'react';
import {
  Ambulance,
  Route,
  Clock,
  ShieldCheck,
  TrafficCone,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MapPin
} from 'lucide-react';

import { aiService } from '../../services/aiService';
import type {
  EmergencyAnalysisPayload,
  EmergencyAnalysisResponse
} from '../../services/aiService';

const initialPayload: EmergencyAnalysisPayload = {
  vehicle_id: 'AMB-001',
  detected_label: 'ambulance',
  start_junction: 'J1',
  destination_junction: 'J4',
  road_network: {
    J1: { J2: 5, J3: 10 },
    J2: { J1: 5, J3: 2, J4: 8 },
    J3: { J1: 10, J2: 2, J4: 3 },
    J4: { J2: 8, J3: 3 }
  },
  speed_kmph: 30,
  waiting_time: 5,
  distance_to_junction_km: 2,
  traffic_delay_minutes: 3,
  green_duration: 30,
  signal_phase: 1,
  num_phases: 4,
  green_time: 30,
  pedestrians_present: false,
  crossing_completed: true
};

const cardStyle: React.CSSProperties = {
  background: 'var(--surface-secondary, #0f172a)',
  border: '1px solid var(--border-color, #334155)',
  borderRadius: '12px',
  padding: '18px',
  minWidth: 0
};

const mutedStyle: React.CSSProperties = {
  color: 'var(--text-secondary, #94a3b8)',
  fontSize: '13px'
};

function ResultCard({
  title,
  icon,
  children
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article style={cardStyle}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '9px',
        marginBottom: '15px'
      }}>
        {icon}
        <h4 style={{ margin: 0 }}>{title}</h4>
      </div>
      {children}
    </article>
  );
}

export default function EmergencyIntelligencePanel() {
  const [payload, setPayload] =
    useState<EmergencyAnalysisPayload>(initialPayload);

  const [result, setResult] =
    useState<EmergencyAnalysisResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateField = (
    field: keyof EmergencyAnalysisPayload,
    value: string | number | boolean
  ) => {
    setPayload((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const handleAnalyze = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await aiService.analyzeEmergency(payload);
      setResult(response);
    } catch (err) {
      console.error('Emergency intelligence failed:', err);
      setError('Emergency analysis failed. Check the backend and AI service.');
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.result;
  const vehicle = analysis?.vehicle;
  const route = analysis?.route;
  const arrival = analysis?.arrival_estimate;
  const safety = analysis?.signal_safety;
  const corridor = analysis?.green_corridor;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>AI Emergency Intelligence</h3>
          <p>
            AI-powered emergency classification, route optimization
            and green corridor coordination.
          </p>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleAnalyze}>
        <h4>Emergency Vehicle Details</h4>

        <label>
          Vehicle ID
          <input
            required
            value={payload.vehicle_id}
            onChange={(e) => updateField('vehicle_id', e.target.value)}
          />
        </label>

        <label>
          Emergency Vehicle Type
          <select
            value={payload.detected_label}
            onChange={(e) => updateField('detected_label', e.target.value)}
          >
            <option value="ambulance">Ambulance</option>
            <option value="fire_truck">Fire Truck</option>
            <option value="police">Police</option>
          </select>
        </label>

        <label>
          Start Junction
          <input
            required
            value={payload.start_junction}
            onChange={(e) => updateField('start_junction', e.target.value)}
          />
        </label>

        <label>
          Destination Junction
          <input
            required
            value={payload.destination_junction}
            onChange={(e) =>
              updateField('destination_junction', e.target.value)
            }
          />
        </label>

        <label>
          Vehicle Speed (km/h)
          <input
            type="number"
            min="0"
            value={payload.speed_kmph}
            onChange={(e) =>
              updateField('speed_kmph', Number(e.target.value))
            }
          />
        </label>

        <label>
          Waiting Time (minutes)
          <input
            type="number"
            min="0"
            value={payload.waiting_time}
            onChange={(e) =>
              updateField('waiting_time', Number(e.target.value))
            }
          />
        </label>

        <label>
          Distance to Junction (km)
          <input
            type="number"
            min="0"
            step="any"
            value={payload.distance_to_junction_km}
            onChange={(e) =>
              updateField('distance_to_junction_km', Number(e.target.value))
            }
          />
        </label>

        <label>
          Traffic Delay (minutes)
          <input
            type="number"
            min="0"
            value={payload.traffic_delay_minutes}
            onChange={(e) =>
              updateField('traffic_delay_minutes', Number(e.target.value))
            }
          />
        </label>

        <label>
          Green Signal Duration (seconds)
          <input
            type="number"
            min="10"
            max="60"
            value={payload.green_duration}
            onChange={(e) =>
              updateField('green_duration', Number(e.target.value))
            }
          />
        </label>

        <label>
          Signal Phase
          <input
            type="number"
            min="0"
            value={payload.signal_phase}
            onChange={(e) =>
              updateField('signal_phase', Number(e.target.value))
            }
          />
        </label>

        <label>
          Number of Signal Phases
          <input
            type="number"
            min="1"
            value={payload.num_phases}
            onChange={(e) =>
              updateField('num_phases', Number(e.target.value))
            }
          />
        </label>

        <label>
          Current Green Time (seconds)
          <input
            type="number"
            min="0"
            value={payload.green_time}
            onChange={(e) =>
              updateField('green_time', Number(e.target.value))
            }
          />
        </label>

        <label>
          Pedestrians Present?
          <select
            value={String(payload.pedestrians_present)}
            onChange={(e) =>
              updateField('pedestrians_present', e.target.value === 'true')
            }
          >
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </label>

        <label>
          Pedestrian Crossing Completed?
          <select
            value={String(payload.crossing_completed)}
            onChange={(e) =>
              updateField('crossing_completed', e.target.value === 'true')
            }
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </label>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Analyzing Emergency...' : 'Run AI Emergency Analysis'}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {result && analysis && (
        <div style={{ marginTop: '24px' }}>
          <div className="panel-heading">
            <div>
              <h3>AI Analysis Results</h3>
              <p>{result.message}</p>
            </div>
            <span className="badge badge-success">Analysis Complete</span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            marginTop: '18px'
          }}>
            <ResultCard
              title="Emergency Vehicle"
              icon={<Ambulance size={20} />}
            >
              <h3>{vehicle?.vehicle_type || 'Unknown'}</h3>
              <p style={mutedStyle}>Vehicle ID: {vehicle?.vehicle_id}</p>
              <p style={mutedStyle}>
                Detection: {vehicle?.detected_label}
              </p>
              <p>
                {vehicle?.is_emergency
                  ? 'Verified emergency classification'
                  : 'Not classified as emergency'}
              </p>
            </ResultCard>

            <ResultCard
              title="Priority Score"
              icon={<Activity size={20} />}
            >
              <h2 style={{ fontSize: '30px', margin: '8px 0' }}>
                {vehicle?.priority_score ?? 'N/A'}
              </h2>
              <p style={mutedStyle}>Calculated emergency priority</p>
            </ResultCard>

            <ResultCard
              title="Arrival Estimation"
              icon={<Clock size={20} />}
            >
              <h2 style={{ fontSize: '30px', margin: '8px 0' }}>
                {arrival?.estimated_arrival_minutes ?? 'N/A'} min
              </h2>
              <p style={mutedStyle}>
                Travel: {arrival?.travel_time_minutes ?? 'N/A'} min
              </p>
              <p style={mutedStyle}>
                Traffic delay: {arrival?.traffic_delay_minutes ?? 'N/A'} min
              </p>
              <p style={mutedStyle}>
                Average speed: {arrival?.speed_kmph ?? 'N/A'} km/h
              </p>
            </ResultCard>

            <ResultCard
              title="Optimized Route"
              icon={<Route size={20} />}
            >
              <h2 style={{ fontSize: '25px', margin: '8px 0' }}>
                {route?.distance ?? 'N/A'} km
              </h2>
              <p style={mutedStyle}>Shortest calculated route</p>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '7px',
                marginTop: '12px'
              }}>
                {route?.route.map((junction, index) => (
                  <span key={`${junction}-${index}`} style={{
                    padding: '6px 9px',
                    borderRadius: '6px',
                    background: 'var(--surface, #1e293b)',
                    border: '1px solid var(--border-color, #475569)',
                    fontSize: '12px'
                  }}>
                    {junction}
                    {index < route.route.length - 1 ? ' →' : ''}
                  </span>
                ))}
              </div>
            </ResultCard>

            <ResultCard
              title="Signal Safety"
              icon={<ShieldCheck size={20} />}
            >
              <h3>
                {safety?.safe ? 'Safe to proceed' : 'Safety check failed'}
              </h3>
              <p style={mutedStyle}>
                Yellow transition: {safety?.yellow_time ?? 'N/A'} sec
              </p>
              <p style={mutedStyle}>
                All-red clearance: {safety?.all_red_time ?? 'N/A'} sec
              </p>
              <p>
                Pedestrian clearance:{' '}
                {safety?.pedestrian_clear ? 'Passed' : 'Not cleared'}
              </p>
              {safety?.errors.map((item, index) => (
                <p className="error-message" key={index}>{item}</p>
              ))}
            </ResultCard>

            <ResultCard
              title="Green Corridor"
              icon={<TrafficCone size={20} />}
            >
              <h3>
                {corridor?.activated ? 'Corridor Activated' : 'Not Activated'}
              </h3>
              <p style={mutedStyle}>
                Mode: {corridor?.mode || 'N/A'}
              </p>
              <p style={mutedStyle}>
                Next junction: {corridor?.next_junction || 'None'}
              </p>
              <p style={mutedStyle}>
                Green duration: {corridor?.details?.green_duration ?? 'N/A'} sec
              </p>
              <p style={mutedStyle}>
                Status: {corridor?.details?.status || 'N/A'}
              </p>
            </ResultCard>
          </div>

          <div style={{
            ...cardStyle,
            marginTop: '16px'
          }}>
            <h4>Corridor Progress</h4>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              margin: '14px 0'
            }}>
              {(corridor?.details?.route || []).map((junction, index) => {
                const cleared = corridor?.details?.cleared_junctions.includes(junction);

                return (
                  <div key={`${junction}-${index}`} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #475569)'
                  }}>
                    {cleared
                      ? <CheckCircle2 size={16} />
                      : <MapPin size={16} />}
                    <span>{junction}</span>
                    <small style={mutedStyle}>
                      {cleared ? 'Cleared' : 'Pending'}
                    </small>
                  </div>
                );
              })}
            </div>

            <p style={mutedStyle}>
              {corridor?.details?.cleared_junctions.length ?? 0}
              {' / '}
              {corridor?.details?.route.length ?? 0}
              {' junctions cleared'}
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px',
            marginTop: '14px',
            borderRadius: '9px',
            background: 'var(--surface-secondary, #0f172a)'
          }}>
            {corridor?.hardware_connected
              ? <CheckCircle2 size={20} />
              : <AlertTriangle size={20} />}
            <div>
              <strong>
                {corridor?.hardware_connected
                  ? 'Hardware Connected'
                  : 'Simulation Mode Only'}
              </strong>
              <p style={{ ...mutedStyle, margin: '4px 0 0' }}>
                {corridor?.hardware_connected
                  ? 'Hardware integration is reported as connected.'
                  : 'No physical traffic signals are being controlled.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
