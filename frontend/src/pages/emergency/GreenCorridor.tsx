
import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import EmergencyAlertCard from '../../components/dashboard/EmergencyAlertCard';
import EmergencyRoute from '../../components/maps/EmergencyRoute';
import TrafficMap from '../../components/maps/TrafficMap';
import { useSocketContext } from '../../context/SocketContext';
import { useAuthStore } from '../../store/authStore';
import {
  greenCorridorService,
  type GreenCorridor,
  type CreateGreenCorridorPayload,
  type GreenCorridorStatus,
  type GreenCorridorVehicleType,
} from '../../services/greenCorridorService';

const initialForm: CreateGreenCorridorPayload = {
  vehicleType: 'ambulance',
  vehicleNumber: '',
  sourceJunctionId: '',
  destinationJunctionId: '',
};

export default function GreenCorridor() {
  const user = useAuthStore((state) => state.user);
  const socket = useSocketContext();

  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin || user?.role === 'trafficOfficer';

  const [corridors, setCorridors] = useState<GreenCorridor[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCorridors = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');

      const data = await greenCorridorService.list();
      setCorridors(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to load green corridors.'
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCorridors();

    if (!socket) return;

    const handleCreated = (corridor: GreenCorridor) => {
      setCorridors((previous) => [
        corridor,
        ...previous.filter((item) => item._id !== corridor._id),
      ]);
    };

    const handleUpdated = (corridor: GreenCorridor) => {
      setCorridors((previous) =>
        previous.map((item) =>
          item._id === corridor._id ? corridor : item
        )
      );
    };

    const handleDeleted = (payload: { corridorId: string }) => {
      setCorridors((previous) =>
        previous.filter(
          (item) =>
            item._id !== payload.corridorId &&
            item.corridorId !== payload.corridorId
        )
      );
    };

    socket.on('greenCorridor:created', handleCreated);
    socket.on('greenCorridor:updated', handleUpdated);
    socket.on('greenCorridor:deleted', handleDeleted);

    return () => {
      socket.off('greenCorridor:created', handleCreated);
      socket.off('greenCorridor:updated', handleUpdated);
      socket.off('greenCorridor:deleted', handleDeleted);
    };
  }, [socket, loadCorridors]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      form.sourceJunctionId.trim().toUpperCase() ===
      form.destinationJunctionId.trim().toUpperCase()
    ) {
      setError('Source and destination junctions must be different.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const payload: CreateGreenCorridorPayload = {
        vehicleType: form.vehicleType,
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
        sourceJunctionId: form.sourceJunctionId.trim().toUpperCase(),
        destinationJunctionId: form.destinationJunctionId.trim().toUpperCase(),
      };

      const created = await greenCorridorService.create(payload);

      setCorridors((previous) => [
        created,
        ...previous.filter((item) => item._id !== created._id),
      ]);

      setForm(initialForm);
      setSuccess('Green corridor request created successfully.');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to create green corridor.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatus = async (
    id: string,
    status: Exclude<GreenCorridorStatus, 'requested'>
  ) => {
    try {
      setError('');
      setSuccess('');

      const updated = await greenCorridorService.updateStatus(id, status);

      setCorridors((previous) =>
        previous.map((item) => (item._id === id ? updated : item))
      );

      setSuccess(`Green corridor ${status} successfully.`);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to update corridor status.'
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this corridor?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await greenCorridorService.delete(id);

      setCorridors((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess('Green corridor deleted successfully.');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to delete green corridor.'
      );
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return 'N/A';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes} min ${remainingSeconds} sec`;
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  };

  return (
    <>
      <PageHeader
        title="Green Corridor Management"
        subtitle="Coordinate safe signal priority across a connected route."
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {canManage && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Create Green Corridor Request</h3>
                <p>Register an emergency vehicle and its source and destination.</p>
              </div>
            </div>

            <form onSubmit={handleCreate}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Emergency Vehicle Type</label>
                  <select
                    value={form.vehicleType}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        vehicleType: event.target.value as GreenCorridorVehicleType,
                      }))
                    }
                  >
                    <option value="ambulance">Ambulance</option>
                    <option value="fire_brigade">Fire Brigade</option>
                    <option value="police">Police</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Vehicle Number</label>
                  <input
                    required
                    minLength={3}
                    maxLength={20}
                    placeholder="DL01AB1234"
                    value={form.vehicleNumber}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        vehicleNumber: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Source Junction ID</label>
                  <input
                    required
                    placeholder="JNC-001"
                    value={form.sourceJunctionId}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        sourceJunctionId: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Destination Junction ID</label>
                  <input
                    required
                    placeholder="JNC-002"
                    value={form.destinationJunctionId}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        destinationJunctionId: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Green Corridor'}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Green Corridor Requests</h3>
              <p>Live records retrieved from the backend.</p>
            </div>
            <button type="button" onClick={() => void loadCorridors()}>
              Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading green corridors...</p>
          ) : corridors.length === 0 ? (
            <p>No green corridor requests found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Corridor ID</th>
                    <th>Vehicle</th>
                    <th>Route</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Estimated Duration</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {corridors.map((corridor) => (
                    <tr key={corridor._id}>
                      <td>{corridor.corridorId}</td>
                      <td>
                        {corridor.vehicleType.replace('_', ' ')}
                        <br />
                        {corridor.vehicleNumber}
                      </td>
                      <td>
                        {corridor.sourceJunctionId}
                        {' → '}
                        {corridor.destinationJunctionId}
                      </td>
                      <td>{corridor.priority}</td>
                      <td>
                        <span className={`status-badge ${corridor.status}`}>
                          {corridor.status}
                        </span>
                      </td>
                      <td>{formatDuration(corridor.estimatedDuration)}</td>
                      <td>{formatDate(corridor.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          {corridor.status === 'requested' && canManage && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleStatus(corridor._id, 'active')
                              }
                            >
                              Activate
                            </button>
                          )}

                          {corridor.status === 'active' && canManage && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleStatus(corridor._id, 'completed')
                                }
                              >
                                Complete
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  void handleStatus(corridor._id, 'cancelled')
                                }
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {corridor.status === 'requested' && canManage && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleStatus(corridor._id, 'cancelled')
                              }
                            >
                              Cancel
                            </button>
                          )}

                          {isAdmin &&
                            corridor.status !== 'active' && (
                              <button
                                type="button"
                                onClick={() => void handleDelete(corridor._id)}
                              >
                                Delete
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Priority response queue</h3>
              <p>Emergency events requiring operator oversight.</p>
            </div>
          </div>
          <EmergencyAlertCard />
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Route coordination</h3>
          </div>
          <EmergencyRoute />
          <TrafficMap />
        </section>
      </div>
    </>
  );
}
