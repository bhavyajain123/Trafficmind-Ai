
import {useEffect, useState} from 'react';
import PageHeader from '../../components/common/PageHeader';
import {useSocketContext} from '../../context/SocketContext';
import {useAuthStore} from '../../store/authStore';
import {
  junctionService,
  type Junction,
  type JunctionPayload
} from '../../services/junctionService';

const emptyForm = {
  junctionId: '',
  name: '',
  description: '',
  address: '',
  latitude: '',
  longitude: '',
  roadsConnected: '2',
  installedAt: ''
};

export default function JunctionManagement() {
  const user = useAuthStore((state) => state.user);
  const socket = useSocketContext();

  const isAdmin = user?.role === 'admin';
  const canManageSignals =
    isAdmin || user?.role === 'trafficOfficer';

  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [signalFilter, setSignalFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');

  const loadJunctions = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await junctionService.list();
      setJunctions(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load junctions from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadJunctions();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const refreshJunctions = async () => {
      try {
        const data = await junctionService.list();
        setJunctions(data);
      } catch (err) {
        console.error('Failed to refresh junctions:', err);
      }
    };

    const handleJunctionChange = () => {
      void refreshJunctions();
    };

    const events = [
      'junction:created',
      'junction:updated',
      'junction:statusChanged',
      'junction:signalStatusChanged',
      'junction:activeChanged',
      'junction:deleted'
    ];

    events.forEach((event) => {
      socket.on(event, handleJunctionChange);
    });

    return () => {
      events.forEach((event) => {
        socket.off(event, handleJunctionChange);
      });
    };
  }, [socket]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const roadsConnected = Number(form.roadsConnected);

    if (
      !form.junctionId.trim() ||
      !form.name.trim() ||
      !form.address.trim() ||
      form.latitude === '' ||
      form.longitude === ''
    ) {
      setError('Please fill all required fields.');
      return;
    }

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError('Enter valid latitude and longitude.');
      return;
    }

    if (
      !Number.isInteger(roadsConnected) ||
      roadsConnected < 2
    ) {
      setError('At least two connected roads are required.');
      return;
    }

    const payload: JunctionPayload = {
      junctionId: form.junctionId.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      location: {
        address: form.address.trim(),
        latitude,
        longitude
      },
      roadsConnected,
      ...(form.installedAt
        ? { installedAt: form.installedAt }
        : {})
    };

    try {
      setSaving(true);
      setError('');
      setMessage('');

      if (editingId) {
        await junctionService.update(editingId, payload);
        setMessage('Junction updated successfully.');
      } else {
        await junctionService.create({
          ...payload,
          status: 'active',
          signalStatus: 'notInstalled',
          isActive: true
        });
        setMessage('Junction registered successfully.');
      }

      resetForm();
      await loadJunctions();
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
        'Unable to save junction.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (junction: Junction) => {
    setEditingId(junction._id);

    setForm({
      junctionId: junction.junctionId,
      name: junction.name,
      description: junction.description || '',
      address: junction.location.address,
      latitude: String(junction.location.latitude),
      longitude: String(junction.location.longitude),
      roadsConnected: String(junction.roadsConnected),
      installedAt: junction.installedAt
        ? junction.installedAt.slice(0, 10)
        : ''
    });

    setError('');
    setMessage('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (
    junction: Junction,
    status: Junction['status']
  ) => {
    try {
      setError('');
      setMessage('');

      await junctionService.updateStatus(junction._id, status);

      setMessage('Junction status updated successfully.');
      await loadJunctions();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to update junction status.'
      );
    }
  };

  const handleSignalChange = async (
    junction: Junction,
    signalStatus: Junction['signalStatus']
  ) => {
    try {
      setError('');
      setMessage('');

      await junctionService.updateSignalStatus(
        junction._id,
        signalStatus
      );

      setMessage('Signal status updated successfully.');
      await loadJunctions();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to update signal status.'
      );
    }
  };

  const handleActiveChange = async (junction: Junction) => {
    try {
      setError('');
      setMessage('');

      await junctionService.updateActiveStatus(
        junction._id,
        !junction.isActive
      );

      setMessage('Junction activation updated.');
      await loadJunctions();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to update activation.'
      );
    }
  };

  const handleDelete = async (junction: Junction) => {
    const confirmed = window.confirm(
      `Delete junction ${junction.junctionId}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      await junctionService.delete(junction._id);

      setMessage('Junction deleted successfully.');

      if (editingId === junction._id) {
        resetForm();
      }

      await loadJunctions();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Unable to delete junction. Check whether cameras are linked.'
      );
    }
  };

  const filteredJunctions = junctions.filter((junction) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      junction.name.toLowerCase().includes(search) ||
      junction.junctionId.toLowerCase().includes(search) ||
      junction.location.address.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === 'all' ||
      junction.status === statusFilter;

    const matchesSignal =
      signalFilter === 'all' ||
      junction.signalStatus === signalFilter;

    const matchesActive =
      activeFilter === 'all' ||
      (activeFilter === 'active' && junction.isActive) ||
      (activeFilter === 'inactive' && !junction.isActive);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesSignal &&
      matchesActive
    );
  });

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSignalFilter('all');
    setActiveFilter('all');
  };

  return (
    <>
      <PageHeader
        title="Junction Management"
        subtitle="Register, configure and manage traffic intersections."
      />

      <div className="page-content">
        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {isAdmin && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>
                  {editingId ? 'Edit Junction' : 'Register New Junction'}
                </h3>
                <p className="muted-label">
                  Junction details and geographical configuration
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Junction ID *
                  <input
                    value={form.junctionId}
                    onChange={(e) =>
                      setForm({ ...form, junctionId: e.target.value })
                    }
                    placeholder="JNC-003"
                    required
                    disabled={!!editingId}
                  />
                </label>

                <label>
                  Junction Name *
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Connaught Place Junction"
                    required
                  />
                </label>

                <label>
                  Location Address *
                  <input
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="New Delhi"
                    required
                  />
                </label>

                <label>
                  Connected Roads *
                  <input
                    type="number"
                    min="2"
                    step="1"
                    value={form.roadsConnected}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        roadsConnected: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Latitude *
                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) =>
                      setForm({ ...form, latitude: e.target.value })
                    }
                    placeholder="28.6315"
                    required
                  />
                </label>

                <label>
                  Longitude *
                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) =>
                      setForm({ ...form, longitude: e.target.value })
                    }
                    placeholder="77.2167"
                    required
                  />
                </label>

                <label>
                  Installation Date
                  <input
                    type="date"
                    value={form.installedAt}
                    onChange={(e) =>
                      setForm({ ...form, installedAt: e.target.value })
                    }
                  />
                </label>

                <label>
                  Description
                  <input
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Junction description"
                  />
                </label>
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
                      ? 'Update Junction'
                      : 'Add Junction'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Registered Junctions</h3>
              <p className="muted-label">
                {junctions.length} junction(s) registered
              </p>
            </div>

            <button
              type="button"
              className="btn"
              onClick={() => void loadJunctions()}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          <div className="form-grid">
            <label>
              Search Junctions
              <input
                placeholder="Search by name, ID or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>

            <label>
              Junction Status
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </label>

            <label>
              Signal Status
              <select
                value={signalFilter}
                onChange={(e) => setSignalFilter(e.target.value)}
              >
                <option value="all">All Signals</option>
                <option value="working">Working</option>
                <option value="faulty">Faulty</option>
                <option value="manual">Manual</option>
                <option value="notInstalled">Not Installed</option>
              </select>
            </label>

            <label>
              Activation
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
              >
                <option value="all">All Junctions</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>

          <div className="form-actions">
            <span className="muted-label">
              Showing {filteredJunctions.length} of {junctions.length} junctions
            </span>

            <button
              type="button"
              className="btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          {loading ? (
            <p className="muted-label">Loading junctions...</p>
          ) : junctions.length === 0 ? (
            <p className="muted-label">No junctions registered yet.</p>
          ) : filteredJunctions.length === 0 ? (
            <p className="muted-label">No matching junctions found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Junction</th>
                    <th>Location</th>
                    <th>Roads</th>
                    <th>Junction Status</th>
                    <th>Signal Status</th>
                    <th>Active</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {filteredJunctions.map((junction) => (
                    <tr key={junction._id}>
                      <td>
                        <strong>{junction.name}</strong>
                        <br />
                        <small>{junction.junctionId}</small>
                      </td>

                      <td>{junction.location.address}</td>

                      <td>{junction.roadsConnected}</td>

                      <td>
                        {isAdmin ? (
                          <select
                            value={junction.status}
                            onChange={(e) =>
                              void handleStatusChange(
                                junction,
                                e.target.value as Junction['status']
                              )
                            }
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="maintenance">Maintenance</option>
                          </select>
                        ) : (
                          junction.status
                        )}
                      </td>

                      <td>
                        {canManageSignals ? (
                          <select
                            value={junction.signalStatus}
                            onChange={(e) =>
                              void handleSignalChange(
                                junction,
                                e.target.value as Junction['signalStatus']
                              )
                            }
                          >
                            <option value="working">Working</option>
                            <option value="faulty">Faulty</option>
                            <option value="manual">Manual</option>
                            <option value="notInstalled">Not Installed</option>
                          </select>
                        ) : (
                          junction.signalStatus
                        )}
                      </td>

                      <td>
                        {isAdmin ? (
                          <button
                            type="button"
                            className="btn"
                            onClick={() => void handleActiveChange(junction)}
                          >
                            {junction.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        ) : (
                          junction.isActive ? 'Active' : 'Inactive'
                        )}
                      </td>

                      {isAdmin && (
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="btn"
                              onClick={() => handleEdit(junction)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="btn btn-danger"
                              onClick={() => void handleDelete(junction)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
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
