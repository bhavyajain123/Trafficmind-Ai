
import { useState } from "react";
import { AlertTriangle, ShieldCheck, Activity, Gauge } from "lucide-react";
import {
  aiService,
  type AccidentAnalysisPayload,
  type AccidentAnalysisResult,
} from "../../services/aiService";

const initialPayload: AccidentAnalysisPayload = {
  collision_detected: false,
  stationary_frames: 0,
  speed: 0,
  abnormal_motion: false,
  previous_speed: 40,
  current_speed: 35,
  previous_direction: 0,
  current_direction: 0,
  distance: 20,
  relative_speed: 5,
  traffic_value: 10,
  vehicles_involved: 1,
  road_blocked: false,
  emergency_required: false,
  injuries_reported: false,
  stopped_vehicle: false,
  camera_confirmation: false,
};

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <h2>{value}</h2>
    </div>
  );
}

export default function AccidentIntelligencePanel() {
  const [payload, setPayload] =
    useState<AccidentAnalysisPayload>(initialPayload);

  const [result, setResult] =
    useState<AccidentAnalysisResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const updateNumber = (
    field: keyof AccidentAnalysisPayload,
    value: string
  ) => {
    setPayload((current) => ({
      ...current,
      [field]: Number(value),
    }));
  };

  const updateBoolean = (
    field: keyof AccidentAnalysisPayload,
    value: boolean
  ) => {
    setPayload((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const analyze = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");
      setResult(null);

      const response = await aiService.analyzeAccident(payload);

      if (!response.success || !response.result?.success) {
        throw new Error(
          response.message || "Accident analysis failed."
        );
      }

      setResult(response.result);
      setMessage(response.message);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to analyze accident."
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPayload(initialPayload);
    setResult(null);
    setError("");
    setMessage("");
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>AI Accident Intelligence</h3>
          <p>
            Analyze incident indicators, motion patterns,
            collision risk and severity.
          </p>
        </div>
        <span className="badge badge-blue">AI Analysis</span>
      </div>

      <form onSubmit={analyze} className="investigation-editor">
        <div className="form-grid">
          <div>
            <label>Previous Speed</label>
            <input
              type="number"
              min="0"
              value={payload.previous_speed}
              onChange={(e) =>
                updateNumber("previous_speed", e.target.value)
              }
            />
          </div>

          <div>
            <label>Current Speed</label>
            <input
              type="number"
              min="0"
              value={payload.current_speed}
              onChange={(e) =>
                updateNumber("current_speed", e.target.value)
              }
            />
          </div>

          <div>
            <label>Previous Direction (degrees)</label>
            <input
              type="number"
              min="0"
              max="359"
              value={payload.previous_direction}
              onChange={(e) =>
                updateNumber("previous_direction", e.target.value)
              }
            />
          </div>

          <div>
            <label>Current Direction (degrees)</label>
            <input
              type="number"
              min="0"
              max="359"
              value={payload.current_direction}
              onChange={(e) =>
                updateNumber("current_direction", e.target.value)
              }
            />
          </div>

          <div>
            <label>Distance</label>
            <input
              type="number"
              min="0"
              value={payload.distance}
              onChange={(e) =>
                updateNumber("distance", e.target.value)
              }
            />
          </div>

          <div>
            <label>Relative Speed</label>
            <input
              type="number"
              value={payload.relative_speed}
              onChange={(e) =>
                updateNumber("relative_speed", e.target.value)
              }
            />
          </div>

          <div>
            <label>Vehicles Involved</label>
            <input
              type="number"
              min="0"
              value={payload.vehicles_involved}
              onChange={(e) =>
                updateNumber("vehicles_involved", e.target.value)
              }
            />
          </div>

          <div>
            <label>Stationary Frames</label>
            <input
              type="number"
              min="0"
              value={payload.stationary_frames}
              onChange={(e) =>
                updateNumber("stationary_frames", e.target.value)
              }
            />
          </div>

          <div>
            <label>Current Vehicle Speed</label>
            <input
              type="number"
              min="0"
              value={payload.speed}
              onChange={(e) =>
                updateNumber("speed", e.target.value)
              }
            />
          </div>

          <div>
            <label>Traffic Value</label>
            <input
              type="number"
              min="0"
              value={payload.traffic_value}
              onChange={(e) =>
                updateNumber("traffic_value", e.target.value)
              }
            />
          </div>
        </div>

        <div className="form-grid">
          {([
            ["collision_detected", "Collision detected"],
            ["abnormal_motion", "Abnormal motion observed"],
            ["road_blocked", "Road blocked"],
            ["emergency_required", "Emergency response required"],
            ["injuries_reported", "Injuries reported"],
            ["stopped_vehicle", "Stopped vehicle"],
            ["camera_confirmation", "Camera confirmation"],
          ] as const).map(([field, label]) => (
            <label
              key={field}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <input
                type="checkbox"
                checked={payload[field]}
                onChange={(e) =>
                  updateBoolean(field, e.target.checked)
                }
              />
              {label}
            </label>
          ))}
        </div>

        <div className="action-row">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <Activity size={16} />
            {loading ? "Analyzing..." : "Analyze Accident"}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={reset}
            disabled={loading}
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="incident-card">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div style={{ marginTop: 24 }}>
          <div className="panel-heading">
            <div>
              <h3>Analysis Results</h3>
              <p>{message}</p>
            </div>
<span
  className={`badge ${
    result.verification.verified
      ? "badge-green"
      : "badge-amber"
  }`}
>
  {result.verification.status.replace(/_/g, " ")}
</span>
          </div>

          <div className="stats-grid">
            <Metric
              label="Accident Type"
              value={result.accident.incident_type}
            />
            <Metric
              label="Collision Risk"
              value={result.collision_risk.risk_level}
            />
            <Metric
              label="Severity"
              value={result.severity.severity_level}
            />
            <Metric
              label="Severity Score"
              value={`${result.severity.severity_score}/4`}
            />
            <Metric
              label="Verification Confidence"
              value={`${(result.verification.confidence * 100).toFixed(0)}%`}
            />
            <Metric
              label="Anomaly"
              value={result.anomaly.is_anomaly ? "Detected" : "Not detected"}
            />
          </div>

          <div className="incident-card">
            <ShieldCheck size={20} />
            <div>
              <strong>Incident Verification</strong>
              <p>
                {result.verification.verified
                  ? "This incident meets the configured verification threshold. Human review is still required."
                  : "This incident requires further review and confirmation."}
              </p>
            </div>
          </div>

          <div className="incident-card">
            <Gauge size={20} />
            <div>
              <strong>Motion Analysis</strong>
              <p>
                Sudden braking: {result.motion.sudden_braking ? "Yes" : "No"}
                {" · "}
                Rapid acceleration: {result.motion.rapid_acceleration ? "Yes" : "No"}
                {" · "}
                Direction change: {result.motion.direction_change ? "Yes" : "No"}
              </p>
              <p>
                Time to collision:{" "}
                {Number.isFinite(result.collision_risk.time_to_collision)
                  ? `${result.collision_risk.time_to_collision.toFixed(2)} seconds`
                  : "Not approaching"}
              </p>
            </div>
          </div>

          {result.anomaly.message && (
            <p className="empty-state">{result.anomaly.message}</p>
          )}
        </div>
      )}
    </section>
  );
}
