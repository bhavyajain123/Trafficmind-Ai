
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  RefreshCw,
  MapPin,
  Calendar,
  Car,
  Users,
  ClipboardCheck,
  Save,
  Plus,
  X,
} from "lucide-react";
import type {
  IncidentSeverity,
  IncidentType,
} from "../../services/incidentService";
import AccidentIntelligencePanel from "../../components/traffic/AccidentIntelligencePanel";
import { incidentService, type Incident } from "../../services/incidentService";
import PageHeader from "../../components/common/PageHeader";
import { useAuthStore } from "../../store/authStore";
import { useSocketContext } from "../../context/SocketContext";
import {
  accidentService,
  type Accident,
  type InvestigationStatus,
} from "../../services/accidentService";
import LiveJunctionPanel from '../../components/traffic/LiveJunctionPanel';

const statusLabels: Record<InvestigationStatus, string> = {
  pending: "Pending",
  investigating: "Investigating",
  completed: "Completed",
};

const severityClass: Record<string, string> = {
  low: "badge-green",
  medium: "badge-amber",
  high: "badge-orange",
  critical: "badge-red",
};

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString();
}

export default function AccidentDetection() {
  const user = useAuthStore((state) => state.user);
  const socket = useSocketContext();

  const [accidents, setAccidents] = useState<Accident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
const [showCreateForm, setShowCreateForm] = useState(false);
const [creating, setCreating] = useState(false);
const [successMessage, setSuccessMessage] = useState("");

const [createForm, setCreateForm] = useState({
  incident: "",
  accidentType: "collision" as
    | "collision"
    | "hitAndRun"
    | "pedestrian"
    | "vehicleOverturn"
    | "fire"
    | "other",
  vehiclesInvolved: "1",
  injuries: "0",
  fatalities: "0",
  accidentDate: "",
});

const [showIncidentForm, setShowIncidentForm] = useState(false);
const [creatingIncident, setCreatingIncident] = useState(false);
const [incidentForm, setIncidentForm] = useState<{
  title: string;
  description: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  address: string;
  latitude: string;
  longitude: string;
}>({
  title: "",
  description: "",
  incidentType: "accident",
  severity: "medium",
  address: "",
  latitude: "28.6139",
  longitude: "77.2090",
});
  const [draftStatus, setDraftStatus] =
    useState<InvestigationStatus>("pending");
  const [draftNotes, setDraftNotes] = useState("");

  const canInvestigate =
    user?.role === "admin" || user?.role === "trafficOfficer";

  const fetchAccidents = useCallback(async () => {
    try {
      setError("");
      const records = await accidentService.getAll();
      setAccidents(records);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to load accident records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAccidents();
  }, [fetchAccidents]);
  useEffect(() => {
  const fetchIncidents = async () => {
    try {
      const records = await incidentService.list();
      setIncidents(records);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to load existing incidents."
      );
    }
  };

  void fetchIncidents();
}, []);

  useEffect(() => {
    if (!socket) return;

    const refresh = () => {
      void fetchAccidents();
    };


    
    socket.on("accident:created", refresh);
    socket.on("accident:updated", refresh);
    socket.on("accident:investigationUpdated", refresh);

    return () => {
      socket.off("accident:created", refresh);
      socket.off("accident:updated", refresh);
      socket.off("accident:investigationUpdated", refresh);
    };
  }, [socket, fetchAccidents]);

  const filteredAccidents = useMemo(() => {
    if (filter === "all") return accidents;

    return accidents.filter(
      (accident) => accident.investigationStatus === filter
    );
  }, [accidents, filter]);

  const counts = useMemo(
    () => ({
      total: accidents.length,
      pending: accidents.filter(
        (item) => item.investigationStatus === "pending"
      ).length,
      investigating: accidents.filter(
        (item) => item.investigationStatus === "investigating"
      ).length,
      completed: accidents.filter(
        (item) => item.investigationStatus === "completed"
      ).length,
    }),
    [accidents]
  );

  const startEditing = (accident: Accident) => {
    setEditingId(accident._id);
    setDraftStatus(accident.investigationStatus);
    setDraftNotes(accident.investigationNotes || "");
  };

  const saveInvestigation = async (id: string) => {
    try {
      setSavingId(id);
      setError("");

      const updated = await accidentService.updateInvestigation(id, {
        investigationStatus: draftStatus,
        investigationNotes: draftNotes,
      });

      setAccidents((current) =>
        current.map((item) => (item._id === id ? updated : item))
      );

      setEditingId(null);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to update investigation."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateAccident = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (!createForm.incident) {
    setError("Please select an incident.");
    return;
  }

  try {
    setCreating(true);
    setError("");
    setSuccessMessage("");

    await accidentService.create({
      incident: createForm.incident,
      accidentType: createForm.accidentType,
      vehiclesInvolved: Number(createForm.vehiclesInvolved),
      injuries: Number(createForm.injuries),
      fatalities: Number(createForm.fatalities),
      ...(createForm.accidentDate
        ? { accidentDate: createForm.accidentDate }
        : {}),
    });

    setSuccessMessage("Accident record created successfully.");

    setCreateForm({
      incident: "",
      accidentType: "collision",
      vehiclesInvolved: "1",
      injuries: "0",
      fatalities: "0",
      accidentDate: "",
    });

    setShowCreateForm(false);
    await fetchAccidents();
  } catch (err: any) {
    setError(
      err?.response?.data?.message ||
        "Unable to create accident record."
    );
  } finally {
    setCreating(false);
  }
};
const handleCreateIncident = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  try {
    setCreatingIncident(true);
    setError("");
    setSuccessMessage("");

    await incidentService.create({
      title: incidentForm.title.trim(),
      description: incidentForm.description.trim(),
      incidentType: incidentForm.incidentType,
      severity: incidentForm.severity,
      location: {
        address: incidentForm.address.trim(),
        latitude: Number(incidentForm.latitude),
        longitude: Number(incidentForm.longitude),
      },
    });

    const updatedIncidents = await incidentService.list();
    setIncidents(updatedIncidents);

    setIncidentForm({
      title: "",
      description: "",
      incidentType: "accident",
      severity: "medium",
      address: "",
      latitude: "28.6139",
      longitude: "77.2090",
    });

    setShowIncidentForm(false);
    setSuccessMessage("Incident reported successfully. You can now create its accident record.");
  } catch (err: any) {
    setError(
      err?.response?.data?.message ||
        "Unable to report incident."
    );
  } finally {
    setCreatingIncident(false);
  }
};

  return (
    <>
      <PageHeader
        title="Accident Detection"
        subtitle="Review reported accident records and manage investigation status."
      />
      <div className="page-content" style={{ paddingBottom: 0 }}>
        <LiveJunctionPanel focus="accidents" />
      </div>
      <AccidentIntelligencePanel />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              
              <h3>Accident Investigation Overview</h3>
              <p>Live records retrieved from the backend.</p>
            </div>
<button
  type="button"
  className="btn btn-primary"
  onClick={() => {
    setError("");
    setSuccessMessage("");
    setShowCreateForm((current) => !current);
  }}
>
  <Plus size={15} />
  Create Accident
</button>

<button
  type="button"
  className="btn btn-secondary"
  onClick={() => {
    setError("");
    setSuccessMessage("");
    setShowIncidentForm((current) => !current);
  }}
>
  <Plus size={15} />
  Report Incident
</button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void fetchAccidents()}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Accidents</span>
              <h2>{counts.total}</h2>
            </div>

            <div className="stat-card">
              <span>Pending</span>
              <h2>{counts.pending}</h2>
            </div>

            <div className="stat-card">
              <span>Investigating</span>
              <h2>{counts.investigating}</h2>
            </div>

            <div className="stat-card">
              <span>Completed</span>
              <h2>{counts.completed}</h2>
            </div>
          </div>
        </section>
{showIncidentForm && (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <h3>Report New Incident</h3>
        <p>Register a traffic incident in the system.</p>
      </div>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setShowIncidentForm(false)}
      >
        <X size={16} />
        Close
      </button>
    </div>

    <form
      className="investigation-editor"
      onSubmit={handleCreateIncident}
    >
      <div className="form-grid">
        <div>
          <label>Incident Title *</label>
          <input
            required
            minLength={5}
            maxLength={120}
            value={incidentForm.title}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                title: e.target.value,
              })
            }
            placeholder="Vehicle collision near metro station"
          />
        </div>

        <div>
          <label>Incident Type *</label>
          <select
            value={incidentForm.incidentType}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                incidentType: e.target.value as IncidentType,
              })
            }
          >
            <option value="accident">Accident</option>
            <option value="trafficJam">Traffic Jam</option>
            <option value="roadBlockage">Road Blockage</option>
            <option value="signalFailure">Signal Failure</option>
            <option value="roadDamage">Road Damage</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label>Severity *</label>
          <select
            value={incidentForm.severity}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                severity: e.target.value as IncidentSeverity,
              })
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div>
          <label>Location Address *</label>
          <input
            required
            minLength={3}
            value={incidentForm.address}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                address: e.target.value,
              })
            }
            placeholder="Enter incident location"
          />
        </div>

        <div>
          <label>Latitude *</label>
          <input
            type="number"
            required
            min="-90"
            max="90"
            step="any"
            value={incidentForm.latitude}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                latitude: e.target.value,
              })
            }
            placeholder="28.7041"
          />
        </div>

        <div>
          <label>Longitude *</label>
          <input
            type="number"
            required
            min="-180"
            max="180"
            step="any"
            value={incidentForm.longitude}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                longitude: e.target.value,
              })
            }
            placeholder="77.1025"
          />
        </div>

        <div className="form-full">
          <label>Incident Description *</label>
          <textarea
            required
            minLength={10}
            maxLength={2000}
            rows={4}
            value={incidentForm.description}
            onChange={(e) =>
              setIncidentForm({
                ...incidentForm,
                description: e.target.value,
              })
            }
            placeholder="Describe what happened..."
          />
        </div>
      </div>

      <div className="action-row">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={creatingIncident}
        >
          <Save size={15} />
          {creatingIncident ? "Reporting..." : "Submit Incident"}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowIncidentForm(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  </section>
)}


        {showCreateForm && (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <h3>Create Accident Record</h3>
        <p>Select an existing incident and enter accident details.</p>
      </div>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setShowCreateForm(false)}
      >
        <X size={16} />
        Close
      </button>
    </div>

    <form onSubmit={handleCreateAccident} className="investigation-editor">
      <div>
        <label htmlFor="accident-incident">Select Incident *</label>
        <select
          id="accident-incident"
          value={createForm.incident}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              incident: event.target.value,
            })
          }
          required
        >
          <option value="">Choose an incident</option>
          {incidents.map((incident) => (
            <option key={incident._id} value={incident._id}>
              {incident.title} — {incident.severity}
            </option>
          ))}
        </select>

        {incidents.length === 0 && (
          <p className="empty-state">
            No accessible incidents found. Create or assign an incident first.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="accident-type">Accident Type *</label>
        <select
          id="accident-type"
          value={createForm.accidentType}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              accidentType: event.target.value as typeof createForm.accidentType,
            })
          }
        >
          <option value="collision">Collision</option>
          <option value="hitAndRun">Hit and Run</option>
          <option value="pedestrian">Pedestrian</option>
          <option value="vehicleOverturn">Vehicle Overturn</option>
          <option value="fire">Fire</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label htmlFor="vehicles-involved">Vehicles Involved</label>
        <input
          id="vehicles-involved"
          type="number"
          min="1"
          value={createForm.vehiclesInvolved}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              vehiclesInvolved: event.target.value,
            })
          }
          required
        />
      </div>

      <div>
        <label htmlFor="accident-injuries">Injuries</label>
        <input
          id="accident-injuries"
          type="number"
          min="0"
          value={createForm.injuries}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              injuries: event.target.value,
            })
          }
          required
        />
      </div>

      <div>
        <label htmlFor="accident-fatalities">Fatalities</label>
        <input
          id="accident-fatalities"
          type="number"
          min="0"
          value={createForm.fatalities}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              fatalities: event.target.value,
            })
          }
          required
        />
      </div>

      <div>
        <label htmlFor="accident-date">Accident Date</label>
        <input
          id="accident-date"
          type="date"
          value={createForm.accidentDate}
          onChange={(event) =>
            setCreateForm({
              ...createForm,
              accidentDate: event.target.value,
            })
          }
        />
      </div>

      <div className="action-row">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={creating || incidents.length === 0}
        >
          {creating ? "Creating..." : "Save Accident"}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowCreateForm(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  </section>
)}

{successMessage && (
  <div className="incident-card">
    <ClipboardCheck size={20} />
    <span>{successMessage}</span>
  </div>
)}

        {error && (
          <div className="incident-card">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}

        <section className="panel">
          <div className="panel-heading">
            <h3>Incident Review Queue</h3>

            <span className="badge badge-amber">
              Human verification required
            </span>
          </div>

          <div className="filter-row">
            {["all", "pending", "investigating", "completed"].map(
              (value) => (
                <button
                  key={value}
                  type="button"
                  className={
                    filter === value
                      ? "btn btn-primary"
                      : "btn btn-secondary"
                  }
                  onClick={() => setFilter(value)}
                >
                  {value === "all"
                    ? "All"
                    : statusLabels[value as InvestigationStatus]}
                </button>
              )
            )}
          </div>

          {loading ? (
            <div className="empty-state">
              Loading accident records...
            </div>
          ) : filteredAccidents.length === 0 ? (
            <div className="empty-state">
              <ShieldAlert size={30} />
              <h3>No accident records found</h3>
              <p>
                No records are available for this filter.
              </p>
            </div>
          ) : (
            <div className="incident-list">
              {filteredAccidents.map((accident) => {
                const incident = accident.incident;
                const isEditing = editingId === accident._id;

                return (
                  <article
                    className="incident-card"
                    key={accident._id}
                  >
                    <div className="emergency-icon">
                      <ShieldAlert size={22} />
                    </div>

                    <div className="incident-details">
                      <div className="incident-title-row">
                        <strong>
                          {incident?.title || "Accident Incident"}
                        </strong>

                        <span
                          className={`badge ${
                            severityClass[incident?.severity] ||
                            "badge-amber"
                          }`}
                        >
                          {(incident?.severity || "unknown").toUpperCase()}
                        </span>
                      </div>

                      <p>
                        {incident?.description ||
                          "No incident description available."}
                      </p>

                      <div className="incident-meta">
                        <span>
                          <MapPin size={14} />
                          {incident?.location?.address || "Location unavailable"}
                        </span>

                        <span>
                          <Calendar size={14} />
                          {formatDate(accident.accidentDate)}
                        </span>

                        <span>
                          <Car size={14} />
                          {accident.vehiclesInvolved} vehicles
                        </span>

                        <span>
                          <Users size={14} />
                          {accident.injuries} injuries
                        </span>
                      </div>

                      <div className="incident-meta">
                        <span>
                          Accident type: {accident.accidentType}
                        </span>
                        <span>
                          Fatalities: {accident.fatalities}
                        </span>
                      </div>

                      <div className="investigation-info">
                        <span>
                          Investigation:{" "}
                          <strong>
                            {statusLabels[accident.investigationStatus]}
                          </strong>
                        </span>

                        {accident.investigatedBy?.name && (
                          <span>
                            Investigated by:{" "}
                            {accident.investigatedBy.name}
                          </span>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="investigation-editor">
                          <label htmlFor={`status-${accident._id}`}>
                            Investigation Status
                          </label>

                          <select
                            id={`status-${accident._id}`}
                            value={draftStatus}
                            onChange={(event) =>
                              setDraftStatus(
                                event.target.value as InvestigationStatus
                              )
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="investigating">
                              Investigating
                            </option>
                            <option value="completed">Completed</option>
                          </select>

                          <label htmlFor={`notes-${accident._id}`}>
                            Investigation Notes
                          </label>

                          <textarea
                            id={`notes-${accident._id}`}
                            value={draftNotes}
                            maxLength={2000}
                            rows={3}
                            className="investigation-notes-input"
                            placeholder="Enter investigation observations..."
                            onChange={(event) =>
                              setDraftNotes(event.target.value)
                            }
                          />

                          <div className="action-row">
                            <button
                              type="button"
                              className="btn btn-primary"
                              disabled={savingId === accident._id}
                              onClick={() =>
                                void saveInvestigation(accident._id)
                              }
                            >
                              <Save size={15} />
                              {savingId === accident._id
                                ? "Saving..."
                                : "Save Investigation"}
                            </button>

                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {accident.investigationNotes && (
                            <p className="investigation-notes">
                              Notes: {accident.investigationNotes}
                            </p>
                          )}

                          {canInvestigate && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => startEditing(accident)}
                            >
                              <ClipboardCheck size={15} />
                              Update Investigation
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
