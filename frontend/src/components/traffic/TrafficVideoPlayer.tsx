
import { useCallback, useEffect, useState } from 'react';
import {
  Video,
  Camera,
  MapPin,
  RefreshCw,
  AlertCircle,
  Play,
  Square,
  Activity,
  CarFront
} from 'lucide-react';

import {
  cameraService,
  type Camera as CameraType
} from '../../services/cameraService';

import {
  aiService,
  type LiveTrafficStatus
} from '../../services/aiService';

export default function TrafficVideoPlayer() {
  const [cameras, setCameras] = useState<CameraType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [liveStatus, setLiveStatus] = useState<LiveTrafficStatus | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [streamError, setStreamError] = useState(false);
  const [streamKey, setStreamKey] = useState(0);

  const fetchCameras = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await cameraService.list();
      setCameras(data);
    } catch (err) {
      console.error('Failed to fetch cameras:', err);
      setError('Unable to load registered cameras. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const refreshLiveStatus = useCallback(async () => {
    try {
      const response = await aiService.getLiveTrafficStatus();
      setLiveStatus(response.data);
      setLiveError('');

      if (response.data.status === 'live') {
        setStreamError(false);
      }
    } catch (err) {
      console.error('Failed to fetch live traffic status:', err);
      setLiveError('Unable to connect to the live monitoring service.');
    }
  }, []);

  useEffect(() => {
    fetchCameras();
    refreshLiveStatus();

    const interval = window.setInterval(() => {
      refreshLiveStatus();
    }, 3000);

    return () => window.clearInterval(interval);
  }, [refreshLiveStatus]);

  const startMonitoring = async () => {
    try {
      setLiveLoading(true);
      setLiveError('');
      setStreamError(false);

      await aiService.startLiveTraffic();

      await refreshLiveStatus();
      setStreamKey((previous) => previous + 1);
    } catch (err) {
      console.error('Failed to start live monitoring:', err);
      setLiveError('Could not start live traffic monitoring. Check the AI service.');
    } finally {
      setLiveLoading(false);
    }
  };

  const stopMonitoring = async () => {
    try {
      setLiveLoading(true);
      setLiveError('');

      await aiService.stopLiveTraffic();
      await refreshLiveStatus();
    } catch (err) {
      console.error('Failed to stop live monitoring:', err);
      setLiveError('Could not stop live traffic monitoring.');
    } finally {
      setLiveLoading(false);
    }
  };

  const isLive = liveStatus?.status === 'live';
  const vehicleTypes = liveStatus?.vehicle_types || {};

  return (
    <div className="space-y-6">

      {/* LIVE AI TRAFFIC MONITORING */}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="panel-heading">
          <div>
            <h3 className="flex items-center gap-2">
              <Activity size={19} />
              Live AI Traffic Monitoring
            </h3>
            <p>Real-time camera feed with YOLO vehicle detection</p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
              }`}
            />
            <span className="text-sm font-semibold">
              {isLive ? 'LIVE' : liveStatus?.status?.toUpperCase() || 'CONNECTING'}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">

          {/* CAMERA STREAM */}

          <div className="lg:col-span-2">
            <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl bg-gray-950">

              {isLive ? (
                streamError ? (
                  <div className="p-6 text-center text-white">
                    <AlertCircle size={34} className="mx-auto mb-3" />
                    <strong>Unable to display camera stream</strong>
                    <p className="mt-2 text-sm text-gray-300">
                      Check the backend stream endpoint and camera connection.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStreamError(false);
                        setStreamKey((previous) => previous + 1);
                      }}
                      className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900"
                    >
                      Retry Stream
                    </button>
                  </div>
                ) : (
                  <img
                    key={streamKey}
                    src={aiService.getLiveTrafficStreamUrl()}
                    alt="Live YOLO traffic detection camera feed"
                    className="h-full max-h-[520px] w-full object-contain"
                    onError={() => setStreamError(true)}
                  />
                )
              ) : (
                <div className="p-8 text-center text-white">
                  <Camera size={48} className="mx-auto mb-4 text-gray-400" />
                  <h4 className="text-lg font-semibold">
                    Live Camera Feed
                  </h4>
                  <p className="mt-2 text-sm text-gray-400">
                    Start monitoring to view the live camera with AI detection.
                  </p>
                </div>
              )}

              {isLive && !streamError && (
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-md bg-red-600 px-3 py-1 text-xs font-bold text-white">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  LIVE YOLO DETECTION
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-sm">Ourinhos - Plaza Shopping</strong>
                <p className="text-xs text-gray-500">
                  External demonstration camera · Brazil
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={startMonitoring}
                  disabled={liveLoading || isLive}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Play size={15} />
                  {liveLoading && !isLive ? 'Starting...' : 'Start'}
                </button>

                <button
                  type="button"
                  onClick={stopMonitoring}
                  disabled={liveLoading || !isLive}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Square size={15} />
                  Stop
                </button>
              </div>
            </div>
          </div>

          {/* LIVE DETECTION STATISTICS */}

          <div className="space-y-4">

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Total Vehicles Detected</p>
              <div className="mt-2 flex items-center gap-3">
                <CarFront size={28} className="text-blue-600" />
                <span className="text-3xl font-bold">
                  {liveStatus?.vehicle_count ?? 0}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <h4 className="mb-3 text-sm font-semibold">
                Vehicle Classification
              </h4>

              {Object.keys(vehicleTypes).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(vehicleTypes).map(([type, count]) => (
                    <div
                      key={type}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="capitalize text-gray-600">
                      {type.replace(/_/g, ' ')}
                      </span>
                      <strong>{count}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No vehicles detected yet.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Monitoring Status</p>
              <p className="mt-2 font-semibold">
                {liveStatus?.status?.toUpperCase() || 'CONNECTING'}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Last updated:{' '}
                {liveStatus?.last_updated
                  ? new Date(liveStatus.last_updated).toLocaleTimeString()
                  : 'Waiting for data'}
              </p>
            </div>

          </div>
        </div>

        {liveError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={17} />
            {liveError}
          </div>
        )}

        {liveStatus?.error && (
          <div className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
            Camera error: {liveStatus.error}
          </div>
        )}
      </section>

      {/* EXISTING REGISTERED CAMERA FEEDS */}

      <section>
        <div className="panel-heading">
          <div>
            <h3>Registered Camera Feeds</h3>
            <p>{cameras.length} camera(s) found in the system</p>
          </div>

          <button type="button" onClick={fetchCameras} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="video-placeholder">
            <RefreshCw size={28} />
            <strong>Loading camera feeds...</strong>
          </div>
        ) : error ? (
          <div className="video-placeholder">
            <AlertCircle size={28} />
            <strong>Camera connection error</strong>
            <span>{error}</span>
            <button type="button" onClick={fetchCameras}>
              Retry
            </button>
          </div>
        ) : cameras.length === 0 ? (
          <div className="video-placeholder">
            <Camera size={32} />
            <strong>No cameras registered</strong>
            <span>Add a camera to view its details here.</span>
          </div>
        ) : (
          <div className="camera-list">
            {cameras.map((camera) => {
              const hasStream = Boolean(camera.streamUrl?.trim());

              return (
                <div className="video-placeholder" key={camera._id}>
                  <div className="video-scan" />

                  <Camera size={32} />

                  <strong>{camera.name}</strong>

                  <span>Camera ID: {camera.cameraId}</span>

                  <span>
                    <MapPin size={14} />{' '}
                    {camera.junction?.name ||
                      camera.location?.address ||
                      'Location not assigned'}
                  </span>

                  <div className="video-tag">
                    <Video size={13} />
                    {camera.status.toUpperCase()}
                  </div>

                  <span>
                    {hasStream
                      ? 'Stream URL configured. Live playback depends on stream compatibility.'
                      : 'No stream connected. Add an authorized CCTV / RTSP stream URL.'}
                  </span>

                  <span>
                    {camera.isActive ? 'Camera active' : 'Camera inactive'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
