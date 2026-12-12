import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, RefreshCw, Siren } from 'lucide-react';

import { emergencyService } from '../../services/emergencyService';
import type {
  Emergency,
  EmergencyStatus,
  EmergencyType,
  EmergencyPriority,
  CreateEmergencyPayload
} from '../../services/emergencyService';
import { useSocketContext } from '../../context/SocketContext';
import { userService } from '../../services/userService';
import type { AppUser } from '../../services/userService';
import { useAuthStore } from '../../store/authStore';
const allowedStatusTransitions: Record<EmergencyStatus, EmergencyStatus[]> = {
  pending: ['acknowledged', 'cancelled'],
  acknowledged: ['dispatched', 'cancelled'],
  dispatched: ['onScene', 'cancelled'],
  onScene: ['resolved', 'cancelled'],
  resolved: [],
  cancelled: []
};

const getAvailableStatuses = (currentStatus: EmergencyStatus) => [
  currentStatus,
  ...allowedStatusTransitions[currentStatus]
];

const isClosedEmergency = (status: EmergencyStatus) =>
  status === 'resolved' || status === 'cancelled';

export default function EmergencyManagement() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin || user?.role === 'trafficOfficer';
const socket = useSocketContext();
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [officers, setOfficers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    emergencyId: '',
    emergencyType: 'traffic' as EmergencyType,
    title: '',
    description: '',
    priority: 'high' as EmergencyPriority,
    address: '',
    latitude: '',
    longitude: ''
  });

  const [selectedOfficers, setSelectedOfficers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const loadEmergencies = useCallback(async () => {
    try {
      setError('');
      const response = await emergencyService.list();
      setEmergencies(response.emergencies || []);
    } catch (err) {
      console.error('Failed to load emergencies:', err);
      setError('Unable to load emergency records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmergencies();
  }, [loadEmergencies]);

  useEffect(() => {
  if (!socket) return;

  const refreshEmergencies = () => {
    loadEmergencies();
  };

  socket.on('emergency:created', refreshEmergencies);
  socket.on('emergency:assigned', refreshEmergencies);
  socket.on('emergency:statusChanged', refreshEmergencies);
  socket.on('emergency:updated', refreshEmergencies);

  return () => {
    socket.off('emergency:created', refreshEmergencies);
    socket.off('emergency:assigned', refreshEmergencies);
    socket.off('emergency:statusChanged', refreshEmergencies);
    socket.off('emergency:updated', refreshEmergencies);
  };
}, [socket, loadEmergencies]);

  useEffect(() => {
    if (!isAdmin) return;

    userService.getTrafficOfficers()
      .then(setOfficers)
      .catch((err) => console.error('Failed to load officers:', err));
  }, [isAdmin]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');

    const payload: CreateEmergencyPayload = {
      emergencyId: form.emergencyId.trim(),
      emergencyType: form.emergencyType,
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      location: {
        address: form.address.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude)
      }
    };

    try {
      await emergencyService.create(payload);
      setMessage('Emergency reported successfully.');
      setForm({
        emergencyId: '',
        emergencyType: 'traffic',
        title: '',
        description: '',
        priority: 'high',
        address: '',
        latitude: '',
        longitude: ''
      });
      await loadEmergencies();
    } catch (err) {
      console.error('Failed to create emergency:', err);
      setError('Unable to create emergency. Please check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async (emergencyId: string) => {
    const officerId = selectedOfficers[emergencyId];

    if (!officerId) {
      setError('Please select an officer first.');
      return;
    }

    try {
      setError('');
      await emergencyService.assign(emergencyId, officerId);
      setMessage('Officer assigned successfully.');
      await loadEmergencies();
    } catch (err) {
      console.error('Failed to assign officer:', err);
      setError('Unable to assign officer. Please try again.');
    }
  };

const handleStatusChange = async (
  emergencyId: string,
  status: EmergencyStatus,
  currentStatus: EmergencyStatus
) => {
  if (!allowedStatusTransitions[currentStatus].includes(status)) {
    setError('This status transition is not allowed.');
    return;
  }

  try {
    setError('');
    await emergencyService.updateStatus(emergencyId, status);
    setMessage('Emergency status updated.');
    await loadEmergencies();
  } catch (err) {
    console.error('Failed to update status:', err);
    setError('Unable to update status. Check the allowed status transition and your permissions.');
  }
};

  const handleSaveNotes = async (emergencyId: string) => {
    try {
      setError('');
      await emergencyService.updateNotes(
        emergencyId,
        notes[emergencyId] || ''
      );
      setMessage('Response notes saved.');
      await loadEmergencies();
    } catch (err) {
      console.error('Failed to save notes:', err);
      setError('Unable to save response notes.');
    }
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Emergency Management</h3>
          <p>Create, assign and manage emergency response records.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadEmergencies}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <form className="form-grid" onSubmit={handleCreate}>
        <h4>Report an Emergency</h4>

        <label>
          Emergency ID
          <input
            required
            value={form.emergencyId}
            placeholder="e.g. EMG-1001"
            onChange={(e) => setForm({ ...form, emergencyId: e.target.value })}
          />
        </label>

        <label>
          Emergency Type
          <select
            value={form.emergencyType}
            onChange={(e) => setForm({ ...form, emergencyType: e.target.value as EmergencyType })}
          >
            <option value="medical">Medical</option>
            <option value="fire">Fire</option>
            <option value="accident">Accident</option>
            <option value="crime">Crime</option>
            <option value="traffic">Traffic</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label>
          Title
          <input
            required
            value={form.title}
            placeholder="Emergency title"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>

        <label>
          Priority
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as EmergencyPriority })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <label>
          Description
          <textarea
            required
            value={form.description}
            placeholder="Describe the emergency"
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        <label>
          Location Address
          <input
            required
            value={form.address}
            placeholder="Full address"
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </label>

        <label>
          Latitude
          <input
            required
            type="number"
            step="any"
            value={form.latitude}
            placeholder="e.g. 28.6139"
            onChange={(e) => setForm({ ...form, latitude: e.target.value })}
          />
        </label>

        <label>
          Longitude
          <input
            required
            type="number"
            step="any"
            value={form.longitude}
            placeholder="e.g. 77.2090"
            onChange={(e) => setForm({ ...form, longitude: e.target.value })}
          />
        </label>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          <Plus size={16} />
          {submitting ? 'Reporting...' : 'Report Emergency'}
        </button>
      </form>

      <div className="emergency-management-list">
        <h4>Emergency Records</h4>

        {loading ? (
          <p>Loading emergency records...</p>
        ) : emergencies.length === 0 ? (
          <p>No emergency records found.</p>
        ) : (
          emergencies.map((emergency) => (
            <article className="panel emergency-management-item" key={emergency._id}>
              <div className="panel-heading">
                <div>
                  <h4><Siren size={16} /> {emergency.title}</h4>
                  <p>{emergency.emergencyId} · {emergency.location?.address}</p>
                </div>
                <span className="badge badge-amber">
                  {emergency.priority.toUpperCase()}
                </span>
              </div>

              <p>{emergency.description}</p>
              <p>
                Status: <strong>{emergency.status}</strong>
                {' · '}
                Assigned to: <strong>{emergency.assignedOfficer?.name || 'Not assigned'}</strong>
              </p>

              {isAdmin && !isClosedEmergency(emergency.status) && (
                <div className="form-row">
                  <select
                    value={selectedOfficers[emergency._id] || ''}
                    onChange={(e) => setSelectedOfficers({
                      ...selectedOfficers,
                      [emergency._id]: e.target.value
                    })}
                  >
                    <option value="">Select traffic officer</option>
                    {officers.map((officer) => (
                      <option key={officer._id} value={officer._id}>
                        {officer.name} ({officer.email})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleAssign(emergency._id)}
                  >
                    Assign Officer
                  </button>
                </div>
              )}

              {canManage && (
                <>
<label>
  Update Status
  <select
    value={emergency.status}
    disabled={isClosedEmergency(emergency.status)}
    onChange={(e) =>
      handleStatusChange(
        emergency._id,
        e.target.value as EmergencyStatus,
        emergency.status
      )
    }
  >
    {getAvailableStatuses(emergency.status).map((status) => (
      <option key={status} value={status}>
        {status}
      </option>
    ))}
  </select>
</label>
                  <label>
                    Response Notes
                    <textarea
                      value={notes[emergency._id] ?? emergency.responseNotes ?? ''}
                      placeholder="Add response notes"
                      onChange={(e) => setNotes({
                        ...notes,
                        [emergency._id]: e.target.value
                      })}
                    />
                  </label>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleSaveNotes(emergency._id)}
                  >
                    Save Notes
                  </button>
                </>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
