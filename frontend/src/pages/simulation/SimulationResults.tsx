
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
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

export default function SimulationResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const id = searchParams.get('id');

  const [simulation, setSimulation] = useState<TrafficSimulation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadResults = async () => {
    if (!id) {
      setError('Simulation ID is missing. Please select a simulation first.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await simulationService.getById(id);
      setSimulation(result);
    } catch (err) {
      console.error('Simulation results error:', err);
      setError('Unable to load simulation results from the backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResults();
  }, [id]);

  const results = simulation?.results;

  const metrics = [
    {
      label: 'Estimated Average Speed',
      value: results?.estimatedAverageSpeed,
      suffix: 'km/h',
    },
    {
      label: 'Estimated Waiting Time',
      value: results?.estimatedWaitingTime,
      suffix: 'sec',
    },
    {
      label: 'Estimated Vehicles Processed',
      value: results?.estimatedVehiclesProcessed,
      suffix: '',
    },
    {
      label: 'Performance Score',
      value: results?.performanceScore,
      suffix: '/100',
    },
  ];

  return (
    <>
      <PageHeader
        title="Simulation Results"
        subtitle="Review estimated traffic performance from executed simulations."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Simulation Details</h3>
              <p>Results retrieved from the simulation backend.</p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => navigate('/simulation')}>
                <ArrowLeft size={16} /> Back
              </button>

              <button
                type="button"
                onClick={() => void loadResults()}
                disabled={loading}
              >
                <RefreshCw size={16} /> Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading simulation results...</p>
          ) : error ? (
            <p role="alert">{error}</p>
          ) : simulation ? (
            <>
              <div className="report-grid">
                <div className="report-tile">
                  <strong>Simulation ID</strong>
                  <span>{simulation.simulationId}</span>
                </div>

                <div className="report-tile">
                  <strong>Simulation Name</strong>
                  <span>{simulation.name}</span>
                </div>

                <div className="report-tile">
                  <strong>Junction</strong>
                  <span>{simulation.junctionId}</span>
                </div>

                <div className="report-tile">
                  <strong>Scenario</strong>
                  <span>{scenarioLabels[simulation.scenario] ?? simulation.scenario}</span>
                </div>

                <div className="report-tile">
                  <strong>Status</strong>
                  <span>{simulation.status.toUpperCase()}</span>
                </div>

                <div className="report-tile">
                  <strong>Input Vehicles</strong>
                  <span>{simulation.input.vehicleCount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="panel-heading" style={{ marginTop: 24 }}>
                <h3>Estimated Simulation Performance</h3>
                <p>Calculated values returned by the backend simulation service.</p>
              </div>

              {simulation.status !== 'completed' ? (
                <p>
                  Results are not available yet. Current simulation status:
                  {' '}{simulation.status}.
                </p>
              ) : (
                <>
                  <div className="report-grid">
                    {metrics.map((metric) => (
                      <div className="report-tile" key={metric.label}>
                        <strong>{metric.label}</strong>
                        <span>
                          {metric.value == null
                            ? 'N/A'
                            : `${Number(metric.value).toLocaleString('en-IN', {
                                maximumFractionDigits: 2,
                              })} ${metric.suffix}`}
                        </span>
                      </div>
                                     ))}
                  </div>

                  <div className="report-grid" style={{ marginTop: 16 }}>
                    <div className="report-tile">
                      <strong>Estimated Congestion Level</strong>
                      <span>
                        {results?.estimatedCongestionLevel?.toUpperCase() ?? 'N/A'}
                      </span>
                    </div>

                    <div className="report-tile">
                      <strong>Simulation Duration</strong>
                      <span>{simulation.input.simulationDuration} minutes</span>
                    </div>
                  </div>
                </>
              )}

              <div className="panel-heading" style={{ marginTop: 24 }}>
                <h3>Simulation Input Configuration</h3>
              </div>

              <div className="report-grid">
                <div className="report-tile">
                  <strong>Traffic Density</strong>
                  <span>{simulation.input.trafficDensity}</span>
                </div>

                <div className="report-tile">
                  <strong>Average Speed Input</strong>
                  <span>{simulation.input.averageSpeed ?? 'N/A'} km/h</span>
                </div>

                <div className="report-tile">
                  <strong>Green Signal</strong>
                  <span>{simulation.input.signalTiming.greenTime} sec</span>
                </div>

                <div className="report-tile">
                  <strong>Yellow Signal</strong>
                  <span>{simulation.input.signalTiming.yellowTime ?? 'N/A'} sec</span>
                </div>

                <div className="report-tile">
                  <strong>Red Signal</strong>
                  <span>{simulation.input.signalTiming.redTime} sec</span>
                </div>
              </div>

              <p style={{ marginTop: 20, fontSize: 13, opacity: 0.75 }}>
                Note: These are backend-calculated estimates based on the configured
                simulation inputs, not measurements from a live traffic simulator.
              </p>
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
