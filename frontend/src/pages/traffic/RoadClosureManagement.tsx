
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useAuthStore } from '../../store/authStore';
import { useSocketContext } from '../../context/SocketContext';
import { junctionService, type Junction } from '../../services/junctionService';
import {
  roadClosureService,
  type ClosureReason,
  type RoadClosure,
  type RoadClosurePayload,
  type RoadClosureStatus,
  type ClosureType,
} from '../../services/roadClosureService';

type FormState = {
  roadName: string;
  description: string;
  reason: ClosureReason;
  closureType: ClosureType;
  affectedJunctions: string[];
  startLocation: string;
  endLocation: string;
  diversionRoute: string;
  startTime: string;
  expectedEndTime: string;
};

const emptyForm: FormState = {
  roadName: '',
  description: '',
  reason: 'construction',
  closureType: 'full',
  affectedJunctions: [],
  startLocation: '',
  endLocation: '',
  diversionRoute: '',
  startTime: '',
  expectedEndTime: '',
};

const reasons: { value: ClosureReason; label: string }[] = [
  { value: 'construction', label: 'Construction' },
  { value: 'accident', label: 'Accident' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'public_event', label: 'Public Event' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'other', label: 'Other' },
];

const statuses: RoadClosureStatus[] = [
  'scheduled',
  'active',
  'completed',
  'cancelled',
];

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString();
};

const toLocalDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const getJunctionId = (item: RoadClosure['affectedJunctions'][number]) =>
  typeof item === 'string' ? item : item._id;

export default function RoadClosureManagement() {
  const user = useAuthStore((state) => state.user);
  const socket = useSocketContext();

  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin || user?.role === 'trafficOfficer';

  const [closures, setClosures] = useState<RoadClosure[]>([]);
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reasonFilter, setReasonFilter] = useState('all');

  const loadData = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);

    try {
      setError('');
      const [closureData, junctionData] = await Promise.all([
        roadClosureService.list(),
        junctionService.list(),
      ]);

      setClosures(closureData);
      setJunctions(junctionData);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to load road closures. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  useEffect(() => {
    if (!socket) return;

    const refresh = () => {
      void loadData();
    };

    socket.on('roadClosure:created', refresh);
    socket.on('roadClosure:updated', refresh);
    socket.on('roadClosure:deleted', refresh);

    return () => {
      socket.off('roadClosure:created', refresh);
      socket.off('roadClosure:updated', refresh);
      socket.off('roadClosure:deleted', refresh);
    };
  }, [socket, loadData]);

  const filteredClosures = useMemo(() => {
    const term = search.trim().toLowerCase();

    return closures.filter((item) => {
      const matchesSearch =
        !term ||
        item.roadName.toLowerCase().includes(term) ||
        item.startLocation.toLowerCase().includes(term) ||
        item.endLocation.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;

      const matchesReason =
        reasonFilter === 'all' || item.reason === reasonFilter;

      return matchesSearch && matchesStatus && matchesReason;
    });
  }, [closures, search, statusFilter, reasonFilter]);

  const counts = useMemo(() => ({
    total: closures.length,
    scheduled: closures.filter((item) => item.status === 'scheduled').length,
    active: closures.filter((item) => item.status === 'active').length,
    completed: closures.filter((item) => item.status === 'completed').length,
    cancelled: closures.filter((item) => item.status === 'cancelled').length,
  }), [closures]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleChange = (
    field: keyof FormState,
    value: string | string[]
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleJunctionChange = (selected: string[]) => {
    setForm((previous) => ({
      ...previous,
      affectedJunctions: selected,
    }));
  };

  const handleEdit = (item: RoadClosure) => {
    setEditingId(item._id);

    setForm({
      roadName: item.roadName,
      description: item.description,
      reason: item.reason,
      closureType: item.closureType,
      affectedJunctions: (item.affectedJunctions || []).map(
        getJunctionId
      ),
      startLocation: item.startLocation,
      endLocation: item.endLocation,
      diversionRoute: item.diversionRoute || '',
      startTime: toLocalDateTime(item.startTime),
      expectedEndTime: toLocalDateTime(item.expectedEndTime),
    });

    setError('');
    setSuccess('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canManage) return;

    if (
      !form.startTime ||
      !form.expectedEndTime ||
      new Date(form.expectedEndTime) <= new Date(form.startTime)
    ) {
      setError('Expected end time must be later than start time.');
      return;
    }

    const payload: RoadClosurePayload = {
      roadName: form.roadName.trim(),
      description: form.description.trim(),
      reason: form.reason,
      closureType: form.closureType,
      affectedJunctions: form.affectedJunctions,
      startLocation: form.startLocation.trim(),
      endLocation: form.endLocation.trim(),
      diversionRoute: form.diversionRoute.trim(),
      startTime: new Date(form.startTime).toISOString(),
      expectedEndTime: new Date(form.expectedEndTime).toISOString(),
    };

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (editingId) {
        await roadClosureService.update(editingId, payload);
        setSuccess('Road closure updated successfully.');
      } else {
        await roadClosureService.create(payload);
        setSuccess('Road closure created successfully.');
      }

      resetForm();
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to save road closure. Please check the details.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: RoadClosureStatus
  ) => {
    const item = closures.find((closure) => closure._id === id);
    if (!item || !canManage) return;

    if (
      item.status === 'completed' ||
      item.status === 'cancelled'
    ) {
      setError('Completed or cancelled closures cannot be reopened.');
      return;
    }

    try {
      setError('');
      setSuccess('');

      await roadClosureService.updateStatus(id, status);
      setSuccess('Road closure status updated successfully.');
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to update road closure status.'
      );
    }
  };

  const handleDelete = async (item: RoadClosure) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete the road closure for ${item.roadName}?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await roadClosureService.delete(item._id);

      if (editingId === item._id) resetForm();

      setSuccess('Road closure deleted successfully.');
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to delete road closure.'
      );
    }
  };

  const getJunctionNames = (item: RoadClosure) => {
    if (!item.affectedJunctions?.length) return 'No junctions selected';

    return item.affectedJunctions
      .map((junction) => {
        if (typeof junction === 'string') {
          const found = junctions.find((j) => j._id === junction);
          return found?.name || junction;
        }
        return junction.name || junction.junctionId || junction._id;
      })
      .join(', ');
  };

  return (
    <div className="page-content">
      <PageHeader
        title="Road Closure Management"
        subtitle="Manage road closures, affected junctions and diversion routes."
      />

      {error && (
        <div className="alert alert-error">
          {error}
          <button
            type="button"
            onClick={() => setError('')}
            className="btn btn-secondary"
          >
            Dismiss
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
          <button
            type="button"
            onClick={() => setSuccess('')}
            className="btn btn-secondary"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="muted-label">Total Closures</span>
          <h2>{counts.total}</h2>
        </div>
        <div className="stat-card">
          <span className="muted-label">Scheduled</span>
          <h2>{counts.scheduled}</h2>
        </div>
        <div className="stat-card">
          <span className="muted-label">Active</span>
          <h2>{counts.active}</h2>
        </div>
        <div className="stat-card">
          <span className="muted-label">Completed</span>
          <h2>{counts.completed}</h2>
        </div>
        <div className="stat-card">
          <span className="muted-label">Cancelled</span>
          <h2>{counts.cancelled}</h2>
        </div>
      </div>

      {canManage && (
        <section className="panel">
          <div className="panel-heading">
            <h2>{editingId ? 'Edit Road Closure' : 'Create Road Closure'}</h2>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="roadName">Road Name *</label>
                <input
                  id="roadName"
                  className="form-control"
                  value={form.roadName}
                  onChange={(e) => handleChange('roadName', e.target.value)}
                  placeholder="e.g. Ring Road"
                  minLength={2}
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reason">Closure Reason *</label>
                <select
                  id="reason"
                  className="form-control"
                  value={form.reason}
                  onChange={(e) =>
                    handleChange('reason', e.target.value as ClosureReason)
                  }
                  required
                >
                  {reasons.map((reason) => (
                    <option key={reason.value} value={reason.value}>
                      {reason.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="closureType">Closure Type *</label>
                <select
                  id="closureType"
                  className="form-control"
                  value={form.closureType}
                  onChange={(e) =>
                    handleChange('closureType', e.target.value as ClosureType)
                  }
                >
                  <option value="full">Full Closure</option>
                  <option value="partial">Partial Closure</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="startLocation">Start Location *</label>
                <input
                  id="startLocation"
                  className="form-control"
                  value={form.startLocation}
                  onChange={(e) => handleChange('startLocation', e.target.value)}
                  placeholder="Starting point"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endLocation">End Location *</label>
                <input
                  id="endLocation"
                  className="form-control"
                  value={form.endLocation}
                  onChange={(e) => handleChange('endLocation', e.target.value)}
                  placeholder="Ending point"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="startTime">Start Time *</label>
                <input
                  id="startTime"
                  type="datetime-local"
                  className="form-control"
                  value={form.startTime}
                  onChange={(e) => handleChange('startTime', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="expectedEndTime">Expected End Time *</label>
                <input
                  id="expectedEndTime"
                  type="datetime-local"
                  className="form-control"
                  value={form.expectedEndTime}
                  onChange={(e) =>
                    handleChange('expectedEndTime', e.target.value)
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="affectedJunctions">Affected Junctions</label>
                <select
                  id="affectedJunctions"
                  className="form-control"
                  multiple
                  value={form.affectedJunctions}
                  onChange={(e) =>
                    handleJunctionChange(
                      Array.from(e.target.selectedOptions, (option) => option.value)
                    )
                  }
                  style={{ minHeight: 110 }}
                >
                  {junctions.map((junction) => (
                    <option key={junction._id} value={junction._id}>
                      {junction.name} ({junction.junctionId})
                    </option>
                  ))}
                </select>
                <small className="muted-label">
                  Hold Ctrl to select multiple junctions.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="diversionRoute">Diversion Route</label>
                <input
                  id="diversionRoute"
                  className="form-control"
                  value={form.diversionRoute}
                  onChange={(e) =>
                    handleChange('diversionRoute', e.target.value)
                  }
                  placeholder="Suggested alternate route"
                  maxLength={500}
                />
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  className="form-control"
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Explain why this road is being closed..."
                  rows={3}
                  minLength={5}
                  maxLength={1000}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Road Closure'
                    : 'Create Road Closure'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Road Closure Records</h2>
            <p className="muted-label">
              {filteredClosures.length} record(s) found
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadData(true)}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        <div className="filters-row">
          <input
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search road or location..."
          />

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
          >
            <option value="all">All Reasons</option>
            {reasons.map((reason) => (
              <option key={reason.value} value={reason.value}>
                {reason.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="muted-label">Loading road closures...</p>
        ) : filteredClosures.length === 0 ? (
          <div className="empty-state">
            <h3>No Road Closures Found</h3>
            <p className="muted-label">
              No records match the selected filters.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Road</th>
                  <th>Reason</th>
                  <th>Type</th>
                  <th>Route</th>
                  <th>Affected Junctions</th>
                  <th>Start Time</th>
                  <th>Expected End</th>
                  <th>Status</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredClosures.map((item) => {
                  const terminal =
                    item.status === 'completed' ||
                    item.status === 'cancelled';

                  return (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.roadName}</strong>
                        <div className="muted-label">
                          {item.description}
                        </div>
                      </td>

                      <td>
                        {reasons.find((r) => r.value === item.reason)?.label ||
                          item.reason}
                      </td>

                      <td>
                        {item.closureType === 'full' ? 'Full' : 'Partial'}
                      </td>

                      <td>
                        <div>{item.startLocation}</div>
                        <div className="muted-label">to {item.endLocation}</div>
                        {item.diversionRoute && (
                          <div className="muted-label">
                            Diversion: {item.diversionRoute}
                          </div>
                        )}
                      </td>

                      <td>{getJunctionNames(item)}</td>

                      <td>{formatDate(item.startTime)}</td>
                      <td>{formatDate(item.expectedEndTime)}</td>

                      <td>
                        <span className={`status-badge status-${item.status}`}>
                          {item.status}
                        </span>
                      </td>

                      {canManage && (
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => handleEdit(item)}
                              disabled={terminal}
                            >
                              Edit
                            </button>

                            <select
                              className="form-control"
                              value={item.status}
                              disabled={terminal}
                              onChange={(e) =>
                                handleStatusChange(
                                  item._id,
                                  e.target.value as RoadClosureStatus
                                )
                              }
                              aria-label={`Change status for ${item.roadName}`}
                            >
                              {statuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>

                            {isAdmin && (
                              <button
                                type="button"
                                className="btn btn-danger"
                                onClick={() => handleDelete(item)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
