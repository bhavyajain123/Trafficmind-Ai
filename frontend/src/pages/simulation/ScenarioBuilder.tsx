
import { useEffect, useState, type FormEvent } from 'react';
import PageHeader from '../../components/common/PageHeader';
import {
  junctionService,
  type Junction,
} from '../../services/junctionService';
import {
  simulationService,
  type SimulationPayload,
  type SimulationScenario,
  type TrafficDensity,
} from '../../services/simulationService';

const initialForm = {
  name: '',
  description: '',
  junctionId: '',
  scenario: 'peak_hour' as SimulationScenario,
  vehicleCount: 500,
  trafficDensity: 'high' as TrafficDensity,
  averageSpeed: 30,
  simulationDuration: 300,
  greenTime: 45,
  yellowTime: 3,
  redTime: 30,
};

const scenarioOptions: { label: string; value: SimulationScenario }[] = [
  { label: 'Normal Traffic', value: 'normal_traffic' },
  { label: 'Heavy Traffic', value: 'heavy_traffic' },
  { label: 'Peak Hour', value: 'peak_hour' },
  { label: 'Signal Optimization', value: 'signal_optimization' },
  { label: 'Emergency Scenario', value: 'emergency_scenario' },
];

export default function ScenarioBuilder() {
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loadingJunctions, setLoadingJunctions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadJunctions = async () => {
      try {
        const data = await junctionService.list();
        if (mounted) {
          const activeJunctions = data.filter(
            (junction) => junction.status === 'active' && junction.isActive
          );
          setJunctions(activeJunctions);
          setForm((previous) => ({
            ...previous,
            junctionId: previous.junctionId || activeJunctions[0]?.junctionId || '',
          }));
        }
      } catch (err) {
        console.error('Junction loading failed:', err);
        if (mounted) setError('Unable to load junctions.');
      } finally {
        if (mounted) setLoadingJunctions(false);
      }
    };

    loadJunctions();

    return () => {
      mounted = false;
    };
  }, []);

  const updateField = <K extends keyof typeof initialForm>(
    key: K,
    value: (typeof initialForm)[K]
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.junctionId) {
      setError('Please select an active junction.');
      return;
    }

    const payload: SimulationPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      junctionId: form.junctionId,
      scenario: form.scenario,
      input: {
        vehicleCount: form.vehicleCount,
        trafficDensity: form.trafficDensity,
        averageSpeed: form.averageSpeed,
        simulationDuration: form.simulationDuration,
        signalTiming: {
          greenTime: form.greenTime,
          yellowTime: form.yellowTime,
          redTime: form.redTime,
        },
      },
    };

    try {
      setSubmitting(true);
      const created = await simulationService.create(payload);

      setSuccess(
        `Simulation ${created.simulationId} created successfully.`
      );

      setForm((previous) => ({
        ...initialForm,
        junctionId: previous.junctionId,
      }));
    } catch (err) {
      console.error('Simulation creation failed:', err);
      setError('Unable to create simulation. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Scenario Builder"
        subtitle="Configure traffic demand, junction conditions and signal timings."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <h3>Simulation Configuration</h3>
            <p>
              Create a simulation using actual junction records and backend
              calculation parameters.
            </p>
          </div>

          {error && <p className="notice">{error}</p>}
          {success && <p className="notice">{success}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Simulation Name
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  placeholder="e.g. Delhi Peak Hour Test"
                  minLength={3}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Junction
                <select
                  value={form.junctionId}
                  onChange={(event) =>
                    updateField('junctionId', event.target.value)
                  }
                  disabled={loadingJunctions || junctions.length === 0}
                  required
                >
                  {junctions.length === 0 && (
                    <option value="">No active junctions available</option>
                  )}
                  {junctions.map((junction) => (
                    <option key={junction._id} value={junction.junctionId}>
                      {junction.name} ({junction.junctionId})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Scenario
                <select
                  value={form.scenario}
                  onChange={(event) =>
                    updateField('scenario', event.target.value as SimulationScenario)
                  }
                >
                  {scenarioOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Traffic Density
                <select
                  value={form.trafficDensity}
                  onChange={(event) =>
                    updateField('trafficDensity', event.target.value as TrafficDensity)
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label>
                Vehicle Count
                <input
                  type="number"
                  min="0"
                  max="100000"
                  value={form.vehicleCount}
                  onChange={(event) =>
                    updateField('vehicleCount', Number(event.target.value))
                  }
                  required
                />
              </label>

              <label>
                Average Speed (km/h)
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={form.averageSpeed}
                  onChange={(event) =>
                    updateField('averageSpeed', Number(event.target.value))
                  }
                  required
                />
              </label>

              <label>
                Simulation Duration (seconds)
                <input
                  type="number"
                  min="1"
                  max="3600"
                  value={form.simulationDuration}
                  onChange={(event) =>
                    updateField('simulationDuration', Number(event.target.value))
                  }
                  required
                />
              </label>

              <label>
                Green Signal Time (seconds)
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={form.greenTime}
                  onChange={(event) =>
                    updateField('greenTime', Number(event.target.value))
                  }
                  required
                />
              </label>

              <label>
                Yellow Signal Time (seconds)
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={form.yellowTime}
                  onChange={(event) =>
                    updateField('yellowTime', Number(event.target.value))
                  }
                  required
                />
              </label>

              <label>
                Red Signal Time (seconds)
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={form.redTime}
                  onChange={(event) =>
                    updateField('redTime', Number(event.target.value))
                  }
                  required
                />
              </label>
            </div>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                placeholder="Describe the purpose of this simulation..."
                maxLength={500}
                rows={3}
              />
            </label>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={
                submitting ||
                loadingJunctions ||
                junctions.length === 0
              }
            >
              {submitting ? 'Creating Simulation...' : 'Create Simulation'}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
