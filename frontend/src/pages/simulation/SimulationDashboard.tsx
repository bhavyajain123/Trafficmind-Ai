
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, RefreshCw, XCircle, Eye } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import {
  simulationService,
  type TrafficSimulation,
} from '../../services/simulationService';

const scenarioLabels: Record<string, string> = {
  normal_traffic: 'Normal Traffic',
  heavy_traffic: 'Heavy Traffic',
  peak_hour: 'Peak Hour',
  signal_optimization: 'Signal Optimization',
  emergency_scenario: 'Emergency Scenario',
};

export default function SimulationDashboard() {
  const [simulations, setSimulations] = useState<TrafficSimulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadSimulations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await simulationService.list();
      setSimulations(data);
    } catch (err) {
      console.error('Simulation loading error:', err);
      setError('Unable to load simulations. Check backend connection and permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSimulations();
  }, [loadSimulations]);

  const handleRun = async (id: string) => {
    try {
      setActionId(id);
      setError('');
      const updated = await simulationService.run(id);

      setSimulations((previous) =>
        previous.map((item) => item._id === id ? updated : item)
      );
    } catch (err) {
      console.error('Simulation run error:', err);
      setError('Unable to run simulation. It may already have been executed.');
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      setActionId(id);
      setError('');
      const updated = await simulationService.cancel(id);

      setSimulations((previous) =>
        previous.map((item) => item._id === id ? updated : item)
      );
    } catch (err) {
      console.error('Simulation cancel error:', err);
      setError('Unable to cancel this simulation.');
    } finally {
      setActionId(null);
    }
  };

  const statusClass = (status: string) =>
    `report-badge report-badge--${
      status === 'completed' ? 'success' :
      status === 'failed' || status === 'cancelled' ? 'danger' :
      status === 'running' ? 'info' : 'warning'
    }`;

  const completed = simulations.filter((item) => item.status === 'completed').length;
  const running = simulations.filter((item) => item.status === 'running').length;
  const drafts = simulations.filter((item) => item.status === 'draft' || item.status === 'queued').length;

  return (
    <>
      <PageHeader
        title="Simulation Center"
        subtitle="Manage, execute and review traffic simulation scenarios."
      />

      <div className="page-content">
        {error && (
          <section className="panel">
            <p role="alert">{error}</p>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <h3>Simulation Overview</h3>
            <p>Summary from saved backend simulation records.</p>
          </div>

          <div className="report-grid">
            <div className="report-tile">
              <strong>Total Simulations</strong>
              <span>{simulations.length}</span>
            </div>
            <div className="report-tile">
              <strong>Completed</strong>
              <span>{completed}</span>
            </div>
            <div className="report-tile">
              <strong>Running</strong>
              <span>{running}</span>
            </div>
            <div className="report-tile">
              <strong>Pending</strong>
              <span>{drafts}</span>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Simulation Records</h3>
              <p>Real simulations retrieved from the backend.</p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => void loadSimulations()}>
                <RefreshCw size={16} /> Refresh
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/simulation/scenario')}
              >
                Create Simulation
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading simulations...</p>
          ) : simulations.length === 0 ? (
            <p>No simulations found. Create your first scenario.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Simulation ID</th>
                    <th>Name</th>
                    <th>Junction</th>
                    <th>Scenario</th>
                    <th>Vehicles</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {simulations.map((item) => (
                    <tr key={item._id}>
                      <td>{item.simulationId}</td>
                      <td>{item.name}</td>
                      <td>{item.junctionId}</td>
                      <td>{scenarioLabels[item.scenario] ?? item.scenario}</td>
                      <td>{item.input.vehicleCount.toLocaleString('en-IN')}</td>
                      <td>
                        <span className={statusClass(item.status)}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {(item.status === 'draft' || item.status === 'queued') && (
                            <button
                              type="button"
                              disabled={actionId === item._id}
                              onClick={() => void handleRun(item._id)}
                            >
                              <Play size={14} /> Run
                            </button>
                          )}

                          {(item.status === 'draft' || item.status === 'queued') && (
                            <button
                              type="button"
                              disabled={actionId === item._id}
                              onClick={() => void handleCancel(item._id)}
                            >
                              <XCircle size={14} /> Cancel
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => navigate(`/simulation/results?id=${item._id}`)}
                          >
                            <Eye size={14} /> Results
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
