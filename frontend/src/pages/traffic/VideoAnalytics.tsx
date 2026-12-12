
import { useState } from 'react';
import {
  Upload,
  Brain,
  RefreshCw,
  AlertCircle,
  Car,
  Activity,
  Gauge,
  Video,
  CheckCircle
} from 'lucide-react';

import PageHeader from '../../components/common/PageHeader';
import {
  aiService,
  type VideoTrackingResult
} from '../../services/aiService';

export default function VideoAnalytics() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<VideoTrackingResult | null>(null);
  const [frameStride, setFrameStride] = useState(3);
const [currentPage, setCurrentPage] = useState(1);
const [frameSearch, setFrameSearch] = useState('');

const pageSize = 20;

  const handleFileChange = (selectedFile?: File) => {
    if (!selectedFile) return;

    const allowedTypes = [
      'video/mp4',
      'video/x-msvideo',
      'video/quicktime',
      'video/x-matroska'
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please upload an MP4, AVI, MOV or MKV video.');
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setError('Video size must be less than 100 MB.');
      return;
    }

    setFile(selectedFile);
    setResult(null);
    setError('');
  };

  const runAnalysis = async () => {
    if (!file) {
      setError('Please select a traffic video first.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const response = await aiService.processVideo(file, frameStride);

      if (!response.success || !response.result) {
        throw new Error(response.message || 'Video processing failed.');
      }

      setResult(response.result);
      setCurrentPage(1);
    } catch (err: unknown) {
      console.error('Video analytics failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to process traffic video.'
      );
    } finally {
      setLoading(false);
    }
  };

  const vehicleCounts = result?.tracking.vehicle_detection_counts ?? {};

  const totalDetections = Object.values(vehicleCounts).reduce(
    (total, count) => total + count,
    0
  );
const filteredFrames = (result?.frames ?? []).filter((frame) => {
  const query = frameSearch.trim().toLowerCase();

  if (!query) return true;

  const frameMatch = String(frame.frame_number).includes(query);

  const trackingMatch = frame.vehicles.some((vehicle) =>
    String(vehicle.track_id).includes(query)
  );

  return frameMatch || trackingMatch;
});

const totalPages = Math.ceil(filteredFrames.length / pageSize);

const visibleFrames = filteredFrames.slice(
  (currentPage - 1) * pageSize,
  currentPage * pageSize
);
const maxVehicleCount = Math.max(
  ...Object.values(vehicleCounts),
  1
);

const exportFramesToCSV = () => {
  if (!result?.frames?.length) return;

  const headers = [
    'Frame Number',
    'Timestamp (Seconds)',
    'Vehicle Count',
    'Tracking IDs'
  ];

  const rows = result.frames.map((frame) => [
    frame.frame_number,
    frame.timestamp_seconds,
    frame.vehicle_count,
    frame.vehicles
      .map((vehicle) => vehicle.track_id)
      .join('; ')
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        )
        .join(',')
    )
    .join('\r\n');

  const blob = new Blob(
    ['\uFEFF' + csvContent],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `traffic-video-tracking-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};


  return (
    <>
      <PageHeader
        title="Video Analytics"
        subtitle="Upload traffic videos for AI-powered vehicle detection and tracking."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>AI Video Processing</h3>
              <p>
                Upload a recorded traffic video to analyze vehicle movement
                and tracking information.
              </p>
            </div>

            <span className="video-tag">
              <Brain size={14} />
              AI Powered
            </span>
          </div>

          <div className="page-content">
            <label
              htmlFor="traffic-video"
              className="video-placeholder"
              style={{ cursor: 'pointer', minHeight: 180 }}
            >
              <Upload size={32} />
              <strong>
                {file ? file.name : 'Upload Traffic Video'}
              </strong>
              <span>
                MP4, AVI, MOV or MKV (maximum 100 MB)
              </span>

              <input
                id="traffic-video"
                type="file"
                accept=".mp4,.avi,.mov,.mkv,video/mp4,video/x-msvideo,video/quicktime,video/x-matroska"
                hidden
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0])
                }
              />
            </label>

            {file && (
              <div className="video-placeholder" style={{ marginTop: 16 }}>
                <Video size={22} />
                <strong>Selected Video</strong>
                <span>{file.name}</span>
                <span>
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            )}

            <div style={{ marginTop: 20 }}>
              <label htmlFor="frame-stride">
                <strong>Frame Processing Interval</strong>
              </label>

              <select
                id="frame-stride"
                value={frameStride}
                onChange={(event) =>
                  setFrameStride(Number(event.target.value))
                }
                disabled={loading}
                style={{
                  display: 'block',
                  width: '100%',
                  maxWidth: 250,
                  padding: 10,
                  marginTop: 8,
                  borderRadius: 8
                }}
              >
                <option value={1}>Every frame (1)</option>
                <option value={2}>Every 2nd frame</option>
                <option value={3}>Every 3rd frame</option>
                <option value={5}>Every 5th frame</option>
                <option value={10}>Every 10th frame</option>
              </select>

              <p style={{ fontSize: 12, marginTop: 6 }}>
                Higher intervals reduce processing time but analyze fewer frames.
              </p>
            </div>

            {error && (
              <div className="video-placeholder" style={{ marginTop: 16 }}>
                <AlertCircle size={22} />
                <strong>Processing Error</strong>
                <span>{error}</span>
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                onClick={runAnalysis}
                disabled={!file || loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="spin" />
                    Processing Video...
                  </>
                ) : (
                  <>
                    <Brain size={16} />
                    Analyze Video
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {result && (
          <>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Video Processing Results</h3>
                  <p>AI-generated video analysis summary.</p>
                </div>

                <span className="video-tag">
                  <CheckCircle size={14} />
                  Completed
                </span>
              </div>

              <div
  className="content-grid"
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 16
  }}
>
                <div className="video-placeholder">
                  <Video size={25} />
                  <strong>Total Frames</strong>
                  <h2>{result.video.total_frames}</h2>
                </div>

                <div className="video-placeholder">
                  <Activity size={25} />
                  <strong>Processed Frames</strong>
                  <h2>{result.video.processed_frames}</h2>
                </div>

                <div className="video-placeholder">
                  <Gauge size={25} />
                  <strong>Video FPS</strong>
                  <h2>
                    {result.video.fps?.toFixed(2) ?? 'N/A'}
                  </h2>
                </div>

                <div className="video-placeholder">
                  <Car size={25} />
                  <strong>Tracking IDs Assigned</strong>
                  <h2>
                    {result.tracking.unique_vehicle_ids_assigned}
                  </h2>
                </div>
              </div>
            </section>

                        <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>AI Annotated Video Preview</h3>
                  <p>
                    Sample frames with detected vehicles and tracking IDs.
                  </p>
                </div>

                <span className="video-tag">
                  {(result.preview_frames ?? []).length} Preview Frames
                </span>
              </div>

              {(result.preview_frames ?? []).length > 0 ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: 16
                  }}
                >
                  {result.preview_frames.map((preview, index) => (
                    <div
                      key={`${preview.frame_number}-${index}`}
                      className="video-placeholder"
                      style={{
                        padding: 10,
                        overflow: 'hidden',
                        alignItems: 'stretch'
                      }}
                    >
                      <img
                        src={preview.image}
                        alt={`Annotated video frame ${preview.frame_number}`}
                        loading="lazy"
                        style={{
                          width: '100%',
                          aspectRatio: '16 / 9',
                          objectFit: 'contain',
                          borderRadius: 8,
                          background: '#0f172a'
                        }}
                      />

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          flexWrap: 'wrap',
                          marginTop: 10
                        }}
                      >
                        <strong>
                          Frame #{preview.frame_number}
                        </strong>

                        <span style={{ fontSize: 13, opacity: 0.75 }}>
                          {preview.timestamp_seconds?.toFixed(2) ?? 'N/A'} s
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="video-placeholder">
                  <Video size={24} />
                  <strong>No Preview Frames Available</strong>
                  <span>
                    Run video analysis again to generate annotated previews.
                  </span>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Vehicle Detection Analytics</h3>
                  <p>
                    Vehicle detections accumulated across processed frames.
                  </p>
                </div>
              </div>

             <div
  className="content-grid"
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 16,
    width: '100%'
  }}
>
  {Object.entries(vehicleCounts).map(([type, count]) => (
                  <div className="video-placeholder" key={type}>
                    <Car size={24} />
                    <strong>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </strong>
                    <h2>{count}</h2>
                  </div>
                ))}
                <div
  className="video-placeholder"
  style={{
    marginTop: 20,
    gridColumn: '1 / -1',
    width: '100%',
    boxSizing: 'border-box'
  }}
>
  <div className="panel-heading">
    <div>
      <h3>Vehicle Detection Distribution</h3>
      <p>Detection frequency across all processed frames.</p>
    </div>
  </div>

  {Object.entries(vehicleCounts).map(([type, count]) => (
    <div key={type} style={{ marginBottom: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 8
        }}
      >
        <strong style={{ textTransform: 'capitalize' }}>
          {type}
        </strong>
        <strong>{count}</strong>
      </div>

      <div
        style={{
          height: 12,
          background: 'rgba(148,163,184,0.15)',
          borderRadius: 20,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(count / maxVehicleCount) * 100}%`,
            background: '#22c55e',
            borderRadius: 20,
            transition: 'width 0.4s ease'
          }}
        />
      </div>
    </div>
  ))}
</div>

                <div className="video-placeholder">
                  <Activity size={24} />
                  <strong>Total Detections</strong>
                  <h2>{totalDetections}</h2>
                </div>
              </div>

              <div className="video-placeholder" style={{ marginTop: 16 }}>
                <strong>Tracking Engine</strong>
                <span>{result.tracking.tracking_engine}</span>
                <strong>Frame Stride</strong>
                <span>{result.video.frame_stride}</span>
              </div>
            </section>

            <section className="panel">
 
<div
  className="panel-heading"
  style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap'
  }}
>
  <div>
    <h3>Frame-wise Tracking Details</h3>
    <p>
      Vehicle detections and tracking IDs for processed frames.
    </p>
  </div>
  
  <button
    type="button"
    onClick={exportFramesToCSV}
    disabled={!result.frames.length}
    style={{
      padding: '10px 16px',
      borderRadius: 8,
      border: 'none',
      background: '#0891b2',
      color: '#ffffff',
      cursor: result.frames.length ? 'pointer' : 'not-allowed',
      opacity: result.frames.length ? 1 : 0.5,
      fontWeight: 600
    }}
  >
    Export CSV
  </button>
</div>

<div style={{ marginBottom: 16 }}>
  <input
    type="text"
    value={frameSearch}
    placeholder="Search by frame number or tracking ID..."
    onChange={(e) => {
      setFrameSearch(e.target.value);
      setCurrentPage(1);
    }}
    style={{
      width: '100%',
      maxWidth: 420,
      padding: '12px 14px',
      borderRadius: 8,
      border: '1px solid var(--border-color, #334155)',
      background: 'rgba(8, 25, 43, 0.7)',
      color: '#e2e8f0',
      outline: 'none'
    }}
  />
  <p style={{ fontSize: 12, marginTop: 6, opacity: 0.7 }}>
    Search matches frame numbers and vehicle tracking IDs.
  </p>
</div>


              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: 12 }}>
                        Frame
                      </th>
                      <th style={{ textAlign: 'left', padding: 12 }}>
                        Timestamp
                      </th>
                      <th style={{ textAlign: 'left', padding: 12 }}>
                        Vehicles
                      </th>
                      <th style={{ textAlign: 'left', padding: 12 }}>
                        Tracking IDs
                      </th>
                    </tr>
                  </thead>


<tbody>
  {visibleFrames.map((frame) => (
    <tr key={frame.frame_number}>
      <td style={{ padding: 12 }}>
        {frame.frame_number}
      </td>
      <td style={{ padding: 12 }}>
        {frame.timestamp_seconds?.toFixed(2) ?? 'N/A'} s
      </td>
      <td style={{ padding: 12 }}>
        {frame.vehicle_count}
      </td>
<td style={{ padding: 12 }}>
  <div style={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6
  }}>
    {frame.vehicles.length > 0 ? (
      frame.vehicles.map((vehicle, index) => (
        <span
          key={`${frame.frame_number}-${vehicle.track_id}-${index}`}
          style={{
            padding: '4px 8px',
            borderRadius: 6,
            background: 'rgba(34, 197, 94, 0.12)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            color: '#4ade80',
            fontSize: 12,
            fontWeight: 600
          }}
        >
          #{vehicle.track_id}
        </span>
      ))
    ) : (
      <span>None</span>
    )}
  </div>
</td>
    </tr>
  ))}
</tbody>
</table>
</div>

<div
  style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginTop: 20
  }}
>
  <span style={{ fontSize: 13 }}>
    Showing{' '}
{filteredFrames.length === 0
  ? 0
  : (currentPage - 1) * pageSize + 1}
    {' '}to{' '}
{Math.min(currentPage * pageSize, filteredFrames.length)}
{' '}of {filteredFrames.length} matching frames
  </span>

  <div style={{ display: 'flex', gap: 8 }}>
    <button
      type="button"
      disabled={currentPage <= 1}
      onClick={() => setCurrentPage((page) => page - 1)}
    >
      Previous
    </button>

    <span style={{ padding: '8px 12px' }}>
      Page {currentPage} / {Math.max(totalPages, 1)}
    </span>

    <button
      type="button"
      disabled={currentPage >= totalPages}
      onClick={() => setCurrentPage((page) => page + 1)}
    >
      Next
    </button>
  </div>
</div>

            </section>
          </>
        )}
      </div>
    </>
  );
}
