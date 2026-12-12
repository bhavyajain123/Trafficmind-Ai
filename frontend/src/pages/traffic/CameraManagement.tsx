
import { useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useSocketContext } from '../../context/SocketContext';
import {
  cameraService,
  type Camera,
  type CameraPayload
} from '../../services/cameraService';
import {
  junctionService,
  type Junction
} from '../../services/junctionService';

const emptyForm = {
  cameraId: '',
  name: '',
  description: '',
  address: '',
  latitude: '',
  longitude: '',
  junction: '',
  streamUrl: ''
};

export default function CameraManagement() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
const [searchTerm, setSearchTerm] = useState('');
const [statusFilter, setStatusFilter] = useState('all');
const [junctionFilter, setJunctionFilter] = useState('all');
const [activeFilter, setActiveFilter] = useState('all');
const socket = useSocketContext();
  const loadCameras = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await cameraService.list();
      setCameras(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load cameras from backend.');
    } finally {
      setLoading(false);
    }
  };
  const loadJunctions = async () => {
  try {
    const data = await junctionService.list({ isActive: true });
    setJunctions(data);
  } catch (err) {
    console.error('Failed to load junctions:', err);
    setError('Unable to load junctions from backend.');
  }
};

useEffect(() => {
  loadCameras();
  loadJunctions();
}, []);

useEffect(() => {
  if (!socket) return;

  const refreshCamerasSilently = async () => {
    try {
      const data = await cameraService.list();
      setCameras(data);
    } catch (err) {
      console.error('Failed to refresh cameras:', err);
    }
  };

  const handleCameraChange = () => {
    void refreshCamerasSilently();
  };

  socket.on('camera:created', handleCameraChange);
  socket.on('camera:updated', handleCameraChange);
  socket.on('camera:statusChanged', handleCameraChange);
  socket.on('camera:activeChanged', handleCameraChange);
  socket.on('camera:deleted', handleCameraChange);

  return () => {
    socket.off('camera:created', handleCameraChange);
    socket.off('camera:updated', handleCameraChange);
    socket.off('camera:statusChanged', handleCameraChange);
    socket.off('camera:activeChanged', handleCameraChange);
    socket.off('camera:deleted', handleCameraChange);
  };
}, [socket]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: CameraPayload = {
      cameraId: form.cameraId.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      location: {
        address: form.address.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude)
      },
      junction: form.junction || null,
      streamUrl: form.streamUrl.trim(),
      isActive: true
      
    };

    if (
      !payload.cameraId ||
      !payload.name ||
      !payload.location.address ||
      form.latitude === '' ||
      form.longitude === ''
    ) {
      setError('Please fill all required fields.');
      return;
    }

    if (
      !Number.isFinite(payload.location.latitude) ||
      !Number.isFinite(payload.location.longitude) ||
      payload.location.latitude < -90 ||
      payload.location.latitude > 90 ||
      payload.location.longitude < -180 ||
      payload.location.longitude > 180
    ) {
      setError('Enter valid latitude and longitude values.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setMessage('');

      if (editingId) {
        await cameraService.update(editingId, payload);
        setMessage('Camera updated successfully.');
      } else {
        await cameraService.create(payload);
        setMessage('Camera added successfully.');
      }

      resetForm();
      await loadCameras();
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.message || 'Unable to save camera.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (camera: Camera) => {
    setEditingId(camera._id);
    setForm({
      cameraId: camera.cameraId,
      name: camera.name,
      description: camera.description || '',
      address: camera.location.address,
      latitude: String(camera.location.latitude),
      longitude: String(camera.location.longitude),
      junction: camera.junction?._id || '',
      streamUrl: camera.streamUrl || ''
    });

    setError('');
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (
    camera: Camera,
    status: Camera['status']
  ) => {
    try {
      setError('');
      await cameraService.updateStatus(camera._id, status);
      setMessage('Camera status updated.');
      await loadCameras();
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to update camera status.'
      );
    }
  };

  const handleActiveChange = async (camera: Camera) => {
    try {
      setError('');
      await cameraService.updateActiveStatus(
        camera._id,
        !camera.isActive
      );
      setMessage('Camera activation updated.');
      await loadCameras();
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to update camera.'
      );
    }
  };

  const handleDelete = async (camera: Camera) => {
    const confirmed = window.confirm(
      `Delete camera ${camera.cameraId}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError('');
      await cameraService.delete(camera._id);
      setMessage('Camera deleted successfully.');

      if (editingId === camera._id) resetForm();

      await loadCameras();
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to delete camera.'
      );
    }
  };
  const filteredCameras = cameras.filter((camera) => {
  const search = searchTerm.toLowerCase().trim();

  const matchesSearch =
    camera.name.toLowerCase().includes(search) ||
    camera.cameraId.toLowerCase().includes(search) ||
    camera.location.address.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === 'all' || camera.status === statusFilter;

  const matchesJunction =
    junctionFilter === 'all' ||
    camera.junction?._id === junctionFilter;

  const matchesActive =
    activeFilter === 'all' ||
    (activeFilter === 'active' && camera.isActive) ||
    (activeFilter === 'inactive' && !camera.isActive);

  return (
    matchesSearch &&
    matchesStatus &&
    matchesJunction &&
    matchesActive
  );
});

const clearFilters = () => {
  setSearchTerm('');
  setStatusFilter('all');
  setJunctionFilter('all');
  setActiveFilter('all');
};

  return (
    <>
      <PageHeader
        title="Camera Management"
        subtitle="Register, configure and manage traffic surveillance cameras."
      />

      <div className="page-content">
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>{editingId ? 'Edit Camera' : 'Register New Camera'}</h3>
              <p className="muted-label">
                Camera details and junction configuration
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Camera ID *
                <input
                  value={form.cameraId}
                  onChange={(e) =>
                    setForm({ ...form, cameraId: e.target.value })
                  }
                  placeholder="CAM-003"
                  required
                  disabled={!!editingId}
                />
              </label>

              <label>
                Camera Name *
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Connaught Place Camera"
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
  Assign Junction
  <select
    value={form.junction}
    onChange={(e) =>
      setForm({ ...form, junction: e.target.value })
    }
  >
    <option value="">No Junction Assigned</option>

    {junctions.map((junction) => (
      <option key={junction._id} value={junction._id}>
        {junction.junctionId} - {junction.name}
      </option>
    ))}
  </select>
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
                Stream URL
                <input
                  value={form.streamUrl}
                  onChange={(e) =>
                    setForm({ ...form, streamUrl: e.target.value })
                  }
                  placeholder="Authorized stream URL"
                />
              </label>

              <label>
                Description
                <input
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Camera description"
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
                    ? 'Update Camera'
                    : 'Add Camera'}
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

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Registered Cameras</h3>
              <p className="muted-label">
                {cameras.length} camera(s) registered
              </p>
            </div>

            <button
              type="button"
              className="btn"
              onClick={loadCameras}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          <div className="form-grid camera-filters">
  <label>
    Search Cameras
    <input
      type="text"
      placeholder="Search by name, ID or location..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </label>

  <label>
    Camera Status
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
    >
      <option value="all">All Statuses</option>
      <option value="online">Online</option>
      <option value="offline">Offline</option>
      <option value="maintenance">Maintenance</option>
    </select>
  </label>

  <label>
    Junction
    <select
      value={junctionFilter}
      onChange={(e) => setJunctionFilter(e.target.value)}
    >
      <option value="all">All Junctions</option>
      {junctions.map((junction) => (
        <option key={junction._id} value={junction._id}>
          {junction.junctionId} - {junction.name}
        </option>
      ))}
    </select>
  </label>

  <label>
    Activation
    <select
      value={activeFilter}
      onChange={(e) => setActiveFilter(e.target.value)}
    >
      <option value="all">All Cameras</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  </label>
</div>

<div className="form-actions">
  <span className="muted-label">
    Showing {filteredCameras.length} of {cameras.length} cameras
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
            <p className="muted-label">Loading cameras...</p>
          ) : cameras.length === 0 ? (
            <p className="muted-label">No cameras registered yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Camera</th>
                    <th>Location</th>
                    <th>Junction</th>
                    <th>Status</th>
                    <th>Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCameras.map((camera) => (
                    <tr key={camera._id}>
                      <td>
                        <strong>{camera.name}</strong>
                        <br />
                        <small>{camera.cameraId}</small>
                      </td>

                      <td>{camera.location.address}</td>

                      <td>
                        {camera.junction?.name || 'Not assigned'}
                      </td>

                      <td>
                        <select
                          value={camera.status}
                          onChange={(e) =>
                            handleStatusChange(
                              camera,
                              e.target.value as Camera['status']
                            )
                          }
                        >
                          <option value="online">Online</option>
                          <option value="offline">Offline</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => handleActiveChange(camera)}
                        >
                          {camera.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn"
                            onClick={() => handleEdit(camera)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(camera)}
                          >
                            Delete
                          </button>
                        </div>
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
