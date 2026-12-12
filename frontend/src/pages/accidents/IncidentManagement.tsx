
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  RefreshCw,
  MapPin,
  Calendar,
  User,
  ClipboardList,
  Trash2,
  UserPlus,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import { incidentService } from "../../services/incidentService";
import type {
  Incident,
  IncidentStatus,
} from "../../services/incidentService";
import { userService } from "../../services/userService";
import type { AppUser } from "../../services/userService";
import { useAuthStore } from "../../store/authStore";

type FilterStatus =
  | "all"
  | "reported"
  | "verified"
  | "assigned"
  | "inProgress"
  | "resolved"
  | "rejected";

const statusOptions: {
  value: IncidentStatus;
  label: string;
}[] = [
  { value: "verified", label: "Verified" },
  { value: "inProgress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

const statusLabels: Record<IncidentStatus, string> = {
  reported: "Reported",
  verified: "Verified",
  assigned: "Assigned",
  inProgress: "In Progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

function formatDate(date?: string) {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusClass(status: IncidentStatus) {
  switch (status) {
    case "resolved":
      return "badge badge-green";
    case "rejected":
      return "badge badge-red";
    case "inProgress":
      return "badge badge-blue";
    case "verified":
      return "badge badge-amber";
    case "assigned":
      return "badge badge-blue";
    default:
      return "badge badge-amber";
  }
}

function getSeverityClass(severity: string) {
  switch (severity) {
    case "critical":
      return "badge badge-red";
    case "high":
      return "badge badge-amber";
    case "medium":
      return "badge badge-blue";
    default:
      return "badge badge-green";
  }
}

export default function IncidentManagement() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "admin";

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [officers, setOfficers] = useState<AppUser[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedStatuses, setSelectedStatuses] = useState<
    Record<string, IncidentStatus>
  >({});

  const [selectedOfficers, setSelectedOfficers] = useState<
    Record<string, string>
  >({});

  const loadData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [incidentData, officerData] = await Promise.all([
        incidentService.list(),
        isAdmin ? userService.getTrafficOfficers() : Promise.resolve(null),
      ]);

      setIncidents(incidentData);

      if (officerData) {
        setOfficers(officerData);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to load incidents. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredIncidents = useMemo(() => {
    if (filter === "all") return incidents;

    return incidents.filter(
      (incident) => incident.status === filter
    );
  }, [incidents, filter]);

  const counts = useMemo(() => {
    return {
      total: incidents.length,
      reported: incidents.filter((i) => i.status === "reported").length,
      inProgress: incidents.filter((i) => i.status === "inProgress").length,
      resolved: incidents.filter((i) => i.status === "resolved").length,
    };
  }, [incidents]);

  const handleStatusUpdate = async (incidentId: string) => {
    const newStatus = selectedStatuses[incidentId];

    if (!newStatus) {
      setError("Please select a status first.");
      return;
    }

    try {
      setUpdatingId(incidentId);
      setError("");
      setSuccess("");

      const updatedIncident = await incidentService.updateStatus(
        incidentId,
        newStatus
      );

      // Update immediately, then reload the authoritative populated list.
      setIncidents((current) =>
        current.map((incident) =>
          incident._id === incidentId ? updatedIncident : incident
        )
      );

      await loadData(true);
      setSuccess("Incident status updated successfully.");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to update incident status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignOfficer = async (incidentId: string) => {
    const officerId = selectedOfficers[incidentId];

    if (!officerId) {
      setError("Please select a traffic officer.");
      return;
    }

    try {
      setAssigningId(incidentId);
      setError("");
      setSuccess("");

      const updatedIncident = await incidentService.assignOfficer(
        incidentId,
        officerId
      );

      // Reload from GET /incidents so populated officer details are shown.
      setIncidents((current) =>
        current.map((incident) =>
          incident._id === incidentId ? updatedIncident : incident
        )
      );

      await loadData(true);
      setSuccess("Traffic officer assigned successfully.");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to assign traffic officer."
      );
    } finally {
      setAssigningId(null);
    }
  };

  const handleDelete = async (incidentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(incidentId);
      setError("");
      setSuccess("");

      await incidentService.delete(incidentId);

      setIncidents((current) =>
        current.filter((incident) => incident._id !== incidentId)
      );

      setSuccess("Incident deleted successfully.");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete incident."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Incident Management"
        subtitle="Triage, assign and resolve reported traffic incidents."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Incident Management Overview</h3>
              <p>Live records retrieved from the backend.</p>
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => void loadData(true)}
              disabled={refreshing}
            >
              <RefreshCw size={15} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Incidents</span>
              <h2>{counts.total}</h2>
            </div>

            <div className="stat-card">
              <span>Reported</span>
              <h2>{counts.reported}</h2>
            </div>

            <div className="stat-card">
              <span>In Progress</span>
              <h2>{counts.inProgress}</h2>
            </div>

            <div className="stat-card">
              <span>Resolved</span>
              <h2>{counts.resolved}</h2>
            </div>
          </div>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            <CheckCircle size={17} />
            {success}
          </div>
        )}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Incident Review Queue</h3>
              <p>Review reported incidents and manage their status.</p>
            </div>

            <span className="badge badge-amber">
              Human verification required
            </span>
          </div>

          <div className="filter-tabs">
            {(
              [
                ["all", "All"],
                ["reported", "Reported"],
                ["verified", "Verified"],
                ["assigned", "Assigned"],
                ["inProgress", "In Progress"],
                ["resolved", "Resolved"],
                ["rejected", "Rejected"],
              ] as [FilterStatus, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                className={`filter-tab ${
                  filter === value ? "active" : ""
                }`}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="empty-state">
              Loading incidents from backend...
            </div>
          ) : filteredIncidents.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={30} />
              <h3>No incidents found</h3>
              <p>There are no incidents under this filter.</p>
            </div>
          ) : (
            <div className="incident-list">
              {filteredIncidents.map((incident) => (
                <article
                  className="incident-card"
                  key={incident._id}
                >
                  <div className="emergency-icon">
                    <ShieldAlert size={23} />
                  </div>

                  <div className="incident-details">
                    <div className="incident-card-heading">
                      <div>
                        <h3>{incident.title}</h3>
                        <p>{incident.description}</p>
                      </div>

                      <div className="incident-badges">
                        <span className={getSeverityClass(incident.severity)}>
                          {incident.severity.toUpperCase()}
                        </span>

                        <span className={getStatusClass(incident.status)}>
                          {statusLabels[incident.status]}
                        </span>
                      </div>
                    </div>

                    <div className="incident-meta">
                      <span>
                        <MapPin size={14} />
                        {incident.location?.address || "Location unavailable"}
                      </span>

                      <span>
                        <Calendar size={14} />
                        {formatDate(incident.createdAt)}
                      </span>

                      <span>
                        <User size={14} />
                        {incident.reportedBy?.name || "Unknown reporter"}
                      </span>

                      <span>
                        <Clock size={14} />
                        {incident.incidentType}
                      </span>
                    </div>

                    <div className="incident-assignment">
                      <span>
                        Assigned officer:{" "}
                        <strong>
                          {incident.assignedOfficer?.name || "Not assigned"}
                        </strong>
                      </span>
                    </div>

                    <div className="incident-actions">
                      <div className="incident-action-group">
                        <label htmlFor={`status-${incident._id}`}>
                          Update status
                        </label>

                        <select
                          id={`status-${incident._id}`}
                          value={
                            selectedStatuses[incident._id] ||
                            (incident.status === "reported" ||
                            incident.status === "assigned"
                              ? ""
                              : incident.status)
                          }
                          onChange={(event) =>
                            setSelectedStatuses((current) => ({
                              ...current,
                              [incident._id]: event.target.value as IncidentStatus,
                            }))
                          }
                          disabled={
                            updatingId === incident._id ||
                            incident.status === "resolved" ||
                            incident.status === "rejected"
                          }
                        >
                          <option value="">Select status</option>

                          {statusOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>

                        <button
                          className="btn btn-primary"
                          onClick={() =>
                            void handleStatusUpdate(incident._id)
                          }
                          disabled={
                            !selectedStatuses[incident._id] ||
                            updatingId === incident._id ||
                            incident.status === "resolved" ||
                            incident.status === "rejected"
                          }
                        >
                          {updatingId === incident._id
                            ? "Updating..."
                            : "Update"}
                        </button>
                      </div>

                      {isAdmin && (
                        <div className="incident-action-group">
                          <label htmlFor={`officer-${incident._id}`}>
                            Assign officer
                          </label>

                          <select
                            id={`officer-${incident._id}`}
                            value={selectedOfficers[incident._id] || ""}
                            onChange={(event) =>
                              setSelectedOfficers((current) => ({
                                ...current,
                                [incident._id]: event.target.value,
                              }))
                            }
                            disabled={assigningId === incident._id}
                          >
                            <option value="">Select officer</option>

                            {officers.map((officer) => (
                              <option
                                key={officer._id}
                                value={officer._id}
                              >
                                {officer.name}
                              </option>
                            ))}
                          </select>

                          <button
                            className="btn btn-secondary"
                            onClick={() =>
                              void handleAssignOfficer(incident._id)
                            }
                            disabled={
                              !selectedOfficers[incident._id] ||
                              assigningId === incident._id
                            }
                          >
                            <UserPlus size={15} />
                            {assigningId === incident._id
                              ? "Assigning..."
                              : "Assign"}
                          </button>
                        </div>
                      )}

                      {isAdmin && (
                        <button
                          className="btn btn-danger"
                          onClick={() => void handleDelete(incident._id)}
                          disabled={deletingId === incident._id}
                        >
                          <Trash2 size={15} />
                          {deletingId === incident._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
