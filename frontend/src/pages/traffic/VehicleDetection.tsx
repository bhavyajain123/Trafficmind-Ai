
import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Search,
  Plus,
  RefreshCw,
  Car,
  Bike,
  Bus,
  Truck,
  Ambulance,
  Pencil,
  Trash2,
  Power,
  X,
} from 'lucide-react';

import PageHeader from '../../components/common/PageHeader';
import { vehicleService, type Vehicle, type VehiclePayload, type VehicleType } from '../../services/vehicleService';
import { useAuthStore } from '../../store/authStore';

const vehicleTypes: VehicleType[] = [
  'car', 'bike', 'bus', 'truck', 'auto', 'ambulance', 'other',
];

const emptyForm: VehiclePayload = {
  registrationNumber: '',
  vehicleType: 'car',
  ownerName: '',
  ownerPhone: '',
  brand: '',
  model: '',
  color: '',
  registrationState: '',
};

const typeLabels: Record<VehicleType, string> = {
  car: 'Car',
  bike: 'Motorcycle',
  bus: 'Bus',
  truck: 'Truck',
  auto: 'Auto',
  ambulance: 'Ambulance',
  other: 'Other',
};

const getVehicleIcon = (type: VehicleType) => {
  switch (type) {
    case 'bike': return Bike;
    case 'bus': return Bus;
    case 'truck': return Truck;
    case 'ambulance': return Ambulance;
    default: return Car;
  }
};

export default function VehicleDetection() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VehiclePayload>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadVehicles = useCallback(async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);

      setError('');

      const data = await vehicleService.list();
      setVehicles(data);
    } catch (err: any) {
      console.error('Vehicle loading error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load vehicles. Please check your permissions and backend connection.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  const counts = useMemo(() => ({
    total: vehicles.length,
    active: vehicles.filter((v) => v.isActive).length,
    inactive: vehicles.filter((v) => !v.isActive).length,
    cars: vehicles.filter((v) => v.vehicleType === 'car').length,
    bikes: vehicles.filter((v) => v.vehicleType === 'bike').length,
    buses: vehicles.filter((v) => v.vehicleType === 'bus').length,
  }), [vehicles]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesSearch =
        vehicle.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
        vehicle.ownerName.toLowerCase().includes(search.toLowerCase()) ||
        (vehicle.brand || '').toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === 'all' || vehicle.vehicleType === typeFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && vehicle.isActive) ||
        (statusFilter === 'inactive' && !vehicle.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [vehicles, search, typeFilter, statusFilter]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (vehicle: Vehicle) => {
    setEditingId(vehicle._id);
    setForm({
      registrationNumber: vehicle.registrationNumber,
      vehicleType: vehicle.vehicleType,
      ownerName: vehicle.ownerName,
      ownerPhone: vehicle.ownerPhone || '',
      brand: vehicle.brand || '',
      model: vehicle.model || '',
      color: vehicle.color || '',
      registrationState: vehicle.registrationState || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.registrationNumber.trim() || !form.ownerName.trim()) {
      setFormError('Registration number and owner name are required.');
      return;
    }

    try {
      setSaving(true);

      const payload: VehiclePayload = {
        ...form,
        registrationNumber: form.registrationNumber.trim().toUpperCase(),
        ownerName: form.ownerName.trim(),
        ownerPhone: form.ownerPhone?.trim(),
        brand: form.brand?.trim(),
        model: form.model?.trim(),
        color: form.color?.trim(),
        registrationState: form.registrationState?.trim(),
      };

      if (editingId) {
        await vehicleService.update(editingId, payload);
      } else {
        await vehicleService.create(payload);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadVehicles(true);
    } catch (err: any) {
      console.error('Vehicle save error:', err);
      setFormError(
        err.response?.data?.message || 'Unable to save vehicle.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (vehicle: Vehicle) => {
    try {
      await vehicleService.updateStatus(vehicle._id, !vehicle.isActive);
      await loadVehicles(true);
    } catch (err: any) {
      console.error('Vehicle status error:', err);
      setError(err.response?.data?.message || 'Unable to update vehicle status.');
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    const confirmed = window.confirm(
      `Delete vehicle ${vehicle.registrationNumber}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await vehicleService.delete(vehicle._id);
      await loadVehicles(true);
    } catch (err: any) {
      console.error('Vehicle delete error:', err);
      setError(err.response?.data?.message || 'Unable to delete vehicle.');
    }
  };

  return (
    <>
      <PageHeader
        title="Vehicle Detection"
        subtitle="Manage registered vehicles and review vehicle records from the database."
      />

      <div className="page-content">
        <div className="stats-grid">
          <div className="mini-stat">
            <strong>{counts.total}</strong>
            <span>Total Vehicles</span>
          </div>
          <div className="mini-stat">
            <strong>{counts.active}</strong>
            <span>Active Vehicles</span>
          </div>
          <div className="mini-stat">
            <strong>{counts.inactive}</strong>
            <span>Inactive Vehicles</span>
          </div>
          <div className="mini-stat">
            <strong>{counts.cars + counts.bikes + counts.buses}</strong>
            <span>Cars, Bikes & Buses</span>
          </div>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Registered Vehicles</h3>
              <p>{filteredVehicles.length} vehicle(s) displayed from the database</p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => void loadVehicles(true)}
                disabled={refreshing}
              >
                <RefreshCw size={15} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>

              {isAdmin && (
                <button type="button" className="btn btn-primary" onClick={openCreateForm}>
                  <Plus size={16} /> Register Vehicle
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="notice" role="alert">
              {error}
              <button type="button" onClick={() => void loadVehicles()}>
                Retry
              </button>
            </div>
          )}

          <div className="filters" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '16px 0' }}>
            <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                aria-label="Search vehicles"
                placeholder="Search registration, owner or brand..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '100%', paddingLeft: '36px' }}
              />
            </div>

            <select
              aria-label="Filter by vehicle type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All vehicle types</option>
              {vehicleTypes.map((type) => (
                <option key={type} value={type}>{typeLabels[type]}</option>
              ))}
            </select>

            <select
              aria-label="Filter by vehicle status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {loading ? (
            <div className="map-loading">Loading registered vehicles...</div>
          ) : filteredVehicles.length === 0 ? (
            <div className="video-placeholder">
              <Car size={32} />
              <strong>No vehicles found</strong>
              <span>
                {vehicles.length === 0
                  ? 'No vehicles have been registered yet.'
                  : 'Try changing your search or filters.'}
              </span>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Registration</th>
                    <th>Owner</th>
                    <th>Brand / Model</th>
                    <th>Type</th>
                    <th>Status</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map((vehicle) => {
                    const Icon = getVehicleIcon(vehicle.vehicleType);

                    return (
                      <tr key={vehicle._id}>
                        <td><Icon size={19} /></td>
                        <td><strong>{vehicle.registrationNumber}</strong></td>
                        <td>
                          {vehicle.ownerName}
                          <br />
                          <small>{vehicle.ownerPhone || 'No phone provided'}</small>
                        </td>
                        <td>
                          {[vehicle.brand, vehicle.model].filter(Boolean).join(' ') || '—'}
                        </td>
                        <td>{typeLabels[vehicle.vehicleType]}</td>
                        <td>
                          <span className={`status-badge ${vehicle.isActive ? 'active' : 'inactive'}`}>
                            {vehicle.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        {isAdmin && (
                          <td>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                type="button"
                                title="Edit vehicle"
                                onClick={() => openEditForm(vehicle)}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                title={vehicle.isActive ? 'Deactivate vehicle' : 'Activate vehicle'}
                                onClick={() => void handleStatus(vehicle)}
                              >
                                <Power size={15} />
                              </button>
                              <button
                                type="button"
                                title="Delete vehicle"
                                onClick={() => void handleDelete(vehicle)}
                              >
                                <Trash2 size={15} />
                              </button>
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

        {showForm && (
          <div
            className="modal-overlay"
            role="presentation"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !saving) setShowForm(false);
            }}
          >
            <section className="modal panel" role="dialog" aria-modal="true" aria-labelledby="vehicle-form-title">
              <div className="panel-heading">
                <div>
                  <h3 id="vehicle-form-title">
                    {editingId ? 'Edit Vehicle' : 'Register Vehicle'}
                  </h3>
                  <p>Enter vehicle registration and owner details.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  aria-label="Close form"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <label>
                    Registration Number *
                    <input
                      required
                      value={form.registrationNumber}
                      onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                      placeholder="DL01AB1234"
                    />
                  </label>

                  <label>
                    Vehicle Type *
                    <select
                      value={form.vehicleType}
                      onChange={(e) => setForm({ ...form, vehicleType: e.target.value as VehicleType })}
                    >
                      {vehicleTypes.map((type) => (
                        <option key={type} value={type}>{typeLabels[type]}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Owner Name *
                    <input
                      required
                      value={form.ownerName}
                      onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                      placeholder="Owner name"
                    />
                  </label>

                  <label>
                    Owner Phone
                    <input
                      value={form.ownerPhone}
                      onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                      placeholder="Phone number"
                    />
                  </label>

                  <label>
                    Brand
                    <input
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      placeholder="e.g. Maruti"
                    />
                  </label>

                  <label>
                    Model
                    <input
                      value={form.model}
                      onChange={(e) => setForm({ ...form, model: e.target.value })}
                      placeholder="e.g. Swift"
                    />
                  </label>

                  <label>
                    Color
                    <input
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      placeholder="Vehicle color"
                    />
                  </label>

                  <label>
                    Registration State
                    <input
                      value={form.registrationState}
                      onChange={(e) => setForm({ ...form, registrationState: e.target.value })}
                      placeholder="Delhi"
                    />
                  </label>
                </div>

                {formError && (
                  <p className="notice" role="alert">{formError}</p>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Register Vehicle'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
