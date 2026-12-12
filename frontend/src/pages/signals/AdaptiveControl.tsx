
import { useEffect, useState } from 'react';
import { useSocketContext } from '../../context/SocketContext';

import PageHeader from '../../components/common/PageHeader';
import SignalController from '../../components/signals/SignalController';
import SignalPhaseCard from '../../components/signals/SignalPhaseCard';
import SignalHistory from '../../components/signals/SignalHistory';

import {
  aiService,
  type SignalOptimizationResult,
  type SignalOptimizationPayload,
} from '../../services/aiService';

import { useSignalStore } from '../../store/signalStore';
import LiveJunctionPanel from '../../components/traffic/LiveJunctionPanel';

export default function AdaptiveControl() {
  const [result, setResult] = useState<SignalOptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
const [saveMessage, setSaveMessage] = useState('');
  const approachData = useSignalStore((state) => state.approachData);

  const northSouthReady = approachData.north_south.ready;
  const eastWestReady = approachData.east_west.ready;
const socket = useSocketContext();
const [liveUpdateMessage, setLiveUpdateMessage] = useState('');

useEffect(() => {
  if (!socket) return;

  const joinAdaptiveRoom = () => {
    socket.emit('signal:adaptive:join');
  };

  const handleAdaptiveUpdate = (event: {
    success: boolean;
    recommendation: SignalOptimizationResult;
    updatedAt: string;
  }) => {
    if (
      !event?.success ||
      !event.recommendation ||
      !Array.isArray(event.recommendation.approaches)
    ) {
      return;
    }

   
    setResult(event.recommendation);

    setLiveUpdateMessage(
      `Live recommendation received at ${new Date(
        event.updatedAt
      ).toLocaleTimeString('en-IN')}`
    );
  };

  
  if (socket.connected) {
    joinAdaptiveRoom();
  }

  
  socket.on('connect', joinAdaptiveRoom);

 
  socket.on('signal:adaptive:updated', handleAdaptiveUpdate);

  return () => {
    socket.emit('signal:adaptive:leave');

    socket.off('connect', joinAdaptiveRoom);

    socket.off(
      'signal:adaptive:updated',
      handleAdaptiveUpdate
    );
  };
}, [socket]);

const generateRecommendation = async () => {
  setError('');
  setSaveMessage('');
  setResult(null);

  if (!northSouthReady || !eastWestReady) {
    setError(
      'Please analyze traffic images for both North/South and East/West approaches in Live Traffic first.'
    );
    return;
  }

  setLoading(true);

  const payload: SignalOptimizationPayload = {
    north_south: {
      name: 'North / South',
      detections: approachData.north_south.detections,
      capacity: 40,
      lane_count: 2,
    },
    east_west: {
      name: 'East / West',
      detections: approachData.east_west.detections,
      capacity: 40,
      lane_count: 2,
    },
    cycle_seconds: 90,
    yellow_seconds: 4,
    min_green: 10,
    max_green: 60,
  };

  try {
    const response = await aiService.optimizeSignalTiming(payload);

    if (!response.success || !response.result?.success) {
      throw new Error(
        response.message || 'Unable to generate signal recommendation'
      );
    }

    // Display generated recommendation
    setResult(response.result);

    // Update existing local session history
    useSignalStore.getState().addHistory(response.result);

    // Save recommendation permanently in MongoDB
    try {
      await aiService.saveSignalHistory(response.result);

      setSaveMessage('Recommendation successfully saved to database.');
    } catch (saveError: unknown) {
      setSaveMessage(
        saveError instanceof Error
          ? `Recommendation generated, but database save failed: ${saveError.message}`
          : 'Recommendation generated, but database save failed.'
      );
    }

  } catch (err: unknown) {
    setError(
      err instanceof Error
        ? err.message
        : 'Something went wrong while optimizing signal timing'
    );
  } finally {
    setLoading(false);
  }
};


  const northSouth = result?.approaches.find(
    (approach) => approach.name === 'North / South'
  );

  const eastWest = result?.approaches.find(
    (approach) => approach.name === 'East / West'
  );

  return (
    <>
      <PageHeader
        title="Adaptive Signal Control"
        subtitle="Generate simulated adaptive signal recommendations using detected traffic data."
      />

      <div className="page-content">
        <LiveJunctionPanel focus="overview" />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Control policy</h3>
              <p>
                Signal timings are simulated. No physical traffic signal
                hardware is connected.
              </p>
            </div>
          </div>

          <SignalController />

          <div className="content-grid equal" style={{ marginTop: 20 }}>
            <div className="signal-demand-card">
              <strong>North / South approach</strong>
              <p>
                Status: {northSouthReady ? 'Traffic analyzed' : 'Analysis pending'}
              </p>
              <p>
                Detected vehicles: {approachData.north_south.detections.length}
              </p>
            </div>

            <div className="signal-demand-card">
              <strong>East / West approach</strong>
              <p>
                Status: {eastWestReady ? 'Traffic analyzed' : 'Analysis pending'}
              </p>
              <p>
                Detected vehicles: {approachData.east_west.detections.length}
              </p>
            </div>
          </div>

          <div style={{ marginTop: 20 }}>
            <button
              type="button"
              className="btn btn-primary signal-generate-btn"
              onClick={generateRecommendation}
              disabled={loading || !northSouthReady || !eastWestReady}
            >
              {loading
                ? 'Generating Recommendation...'
                : 'Generate Signal Recommendation'}
            </button>
          </div>

          {!northSouthReady || !eastWestReady ? (
            <p style={{ marginTop: 12 }}>
              Analyze one traffic image for each approach from the Live Traffic
              page before generating a recommendation.
            </p>
          ) : null}

          {error && (
            <div
              role="alert"
              
              style={{
                marginTop: 15,
                padding: 12,
                borderRadius: 8,
                color: '#dc2626',
                background: 'rgba(220, 38, 38, 0.08)',
              }}
            >
              {error}
            </div>
          )}
        </section>
        {saveMessage && (
  <div
    role="status"
    style={{
      marginTop: 12,
      padding: 12,
      borderRadius: 8,
      color: saveMessage.includes('failed') ? '#dc2626' : '#16a34a',
      background: saveMessage.includes('failed')
        ? 'rgba(220, 38, 38, 0.08)'
        : 'rgba(22, 163, 74, 0.08)',
    }}
  >
    {saveMessage}
  </div>
)}

        <div className="content-grid equal">
          <section className="panel">
{liveUpdateMessage && (
  <p
    role="status"
    style={{
      color: '#16a34a',
      marginTop: 8,
      fontSize: 13
    }}
  >
    ● {liveUpdateMessage}
  </p>
)}

            {result && northSouth && eastWest ? (
              <>
                <div className="phase-grid">
                  <SignalPhaseCard
                    direction="North / South"
                    color="green"
                    seconds={northSouth.green_seconds}
                  />

                  <SignalPhaseCard
                    direction="East / West"
                    color="green"
                    seconds={eastWest.green_seconds}
                  />
                </div>

                <div className="signal-analysis">
                  <h4>Traffic demand analysis</h4>

                  <div className="content-grid equal">
                    <div className="signal-demand-card">
                      <strong>North / South</strong>
                      <p>Demand: {northSouth.demand_score.toFixed(2)}</p>
                      <p>
                        Occupancy:{' '}
                        {northSouth.analysis.occupancy.occupancy_percent.toFixed(2)}%
                      </p>
                      <p>
                        Queue:{' '}
                        {northSouth.analysis.queue.estimated_queue_vehicles} vehicles
                      </p>
                      <p>
                        Congestion: {northSouth.analysis.congestion_level}
                      </p>
                    </div>

                    <div className="signal-demand-card">
                      <strong>East / West</strong>
                      <p>Demand: {eastWest.demand_score.toFixed(2)}</p>
                      <p>
                        Occupancy:{' '}
                        {eastWest.analysis.occupancy.occupancy_percent.toFixed(2)}%
                      </p>
                      <p>
                        Queue:{' '}
                        {eastWest.analysis.queue.estimated_queue_vehicles} vehicles
                      </p>
                      <p>
                        Congestion: {eastWest.analysis.congestion_level}
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <p>
                    <strong>Cycle duration:</strong> {result.cycle_seconds} seconds
                  </p>
                  <p>
                    <strong>Yellow transition:</strong> {result.yellow_seconds} seconds per phase
                  </p>
                  <p>
                    <strong>Optimization:</strong> {result.optimization_method}
                  </p>
                  <p>
                    <strong>Hardware connected:</strong>{' '}
                    {result.hardware_connected ? 'Yes' : 'No - Simulation only'}
                  </p>
                </div>
              </>
            ) : (
              <p>
                No recommendation generated yet. Analyze both traffic
                approaches and generate a recommendation.
              </p>
            )}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h3>Signal timing history</h3>
            </div>

            <SignalHistory />
          </section>
        </div>
      </div>
    </>
  );
}
