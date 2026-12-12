import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import '../signals/smartJunction.css';
import {
  AlertTriangle,
  ArrowRight,
  CarFront,
  Clock3,
  GitFork,
  Siren,
  TrendingDown,
  Zap,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import { useJunction, usePoll } from '../../hooks/useJunction';
import {
  DENSITY_LABEL,
  DIRS,
  DIR_COLOR,
  DIR_HI,
  fmtTime,
  junctionApi,
  type Dir,
} from '../../services/junctionApi';

const CENTER: [number, number] = [28.6692, 77.405];
const OFFSET: Record<Dir, [number, number]> = {
  north: [0.0012, 0],
  south: [-0.0012, 0],
  east: [0, 0.0014],
  west: [0, -0.0014],
};
const tip = {
  background: 'rgba(8,16,29,.96)',
  border: '1px solid rgba(148,163,184,.2)',
  borderRadius: 10,
  fontSize: 11,
};
const sigColor = (s?: string) => (s === 'green' ? '#34d399' : s === 'yellow' ? '#fbbf24' : '#fb7185');

export default function Dashboard() {
  const { state: s, error } = useJunction({ interval: 1000, autoStart: true });
  const { data: hist } = usePoll(junctionApi.history, 3000);
  const { data: events } = usePoll(() => junctionApi.events(12), 3000);

  const rows = (hist ?? []).map((h) => ({ ...h, total: DIRS.reduce((n, d) => n + h[d], 0) }));
  const total = s ? DIRS.reduce((n, d) => n + (s.approaches[d]?.count ?? 0), 0) : 0;
  const avgWait = s ? Math.round(DIRS.reduce((n, d) => n + (s.approaches[d]?.wait ?? 0), 0) / 4) : 0;
  const heavy = s
    ? DIRS.filter((d) => ['high', 'severe'].includes(s.approaches[d]?.density ?? '')).length
    : 0;
  const saved = s?.metrics.delay_saved_percent ?? 0;
  const emDir = s?.emergency.active || s?.emergency.pending;
  const bars = DIRS.map((d) => ({ name: DIR_HI[d], dir: d, count: s?.approaches[d]?.count ?? 0 }));
  const loading = !s && !error;

  return (
    <>
      <PageHeader
        title="City Operations Overview"
        subtitle="Real-time visibility across connected intersections and mobility systems."
      />

      <div className="page-content">
        {error && (
          <div className="notice">
            AI service is offline, so live data cannot load. Start it from the <b>ai-service</b> folder:{' '}
            <code>python -m uvicorn app.main:app --port 8001</code>
          </div>
        )}

        <div className="stats-grid">
          <StatCard
            label="Vehicles detected"
            value={loading ? '…' : total.toLocaleString('en-IN')}
            change="LIVE"
            note="YOLO count across 4 approaches"
            icon={<CarFront size={19} />}
            tone="cyan"
          />
          <StatCard
            label="Delay reduction"
            value={saved > 0 ? `${saved}%` : '—'}
            change={s?.mode === 'fixed' ? 'FIXED' : 'AI'}
            note="vs fixed 30s timer"
            icon={<TrendingDown size={19} />}
            tone="green"
          />
          <StatCard
            label="Active junctions"
            value={s?.running ? '1 / 1' : '0 / 1'}
            change={s?.running ? 'ONLINE' : 'OFF'}
            note={`JN-DL-014 · ${s?.cycle ?? 0} phases`}
            icon={<GitFork size={19} />}
            tone="purple"
          />
          <StatCard
            label="Heavy approaches"
            value={String(heavy)}
            change={`${avgWait}s`}
            note="avg wait at red"
            icon={<AlertTriangle size={19} />}
            tone="amber"
          />
        </div>

        {emDir && (
          <div className="sj-em-bar" style={{ color: '#fff' }}>
            <Siren size={16} /> Emergency vehicle on {DIR_HI[emDir]} approach · green corridor engaged
          </div>
        )}

        <div className="content-grid wide-left">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Traffic volume overview</h3>
                <p>Live vehicles in view, sampled every 2s</p>
              </div>
              <span className="live-tag">
                <i /> LIVE
              </span>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={rows} margin={{ left: -20, right: 6, top: 6 }}>
                <defs>
                  <linearGradient id="dbTot" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="1" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,.08)" strokeDasharray="3 3" />
                <XAxis dataKey="t" tickFormatter={(v) => fmtTime(v)} stroke="#5b6b82" fontSize={10} />
                <YAxis stroke="#5b6b82" fontSize={10} />
                <Tooltip contentStyle={tip} labelFormatter={(v) => fmtTime(Number(v))} />
                <Area dataKey="total" name="Vehicles" stroke="#38bdf8" strokeWidth={2} fill="url(#dbTot)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Junction congestion</h3>
                <p>Vehicle count by approach</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={bars} margin={{ left: -20, right: 6, top: 6 }}>
                <CartesianGrid stroke="rgba(148,163,184,.08)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#5b6b82" fontSize={10} />
                <YAxis stroke="#5b6b82" fontSize={10} allowDecimals={false} />
                <Tooltip contentStyle={tip} cursor={{ fill: 'rgba(148,163,184,.06)' }} />
                <Bar dataKey="count" name="Vehicles" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {bars.map((b) => (
                    <Cell key={b.dir} fill={DIR_COLOR[b.dir]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>

        <div className="content-grid map-grid-layout">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Network situation map</h3>
                <p>Smart Junction JN-DL-014 · Ghaziabad, Delhi NCR</p>
              </div>
              <span className="muted-label">{s?.running ? 'AI service connected' : 'Offline'}</span>
            </div>
            <div style={{ height: 340, borderRadius: 12, overflow: 'hidden' }}>
              <MapContainer
                ref={(m) => {
                  if (m) setTimeout(() => {
                    m.invalidateSize();
                    m.setView(CENTER, 16);
                  }, 300);
                }}
                center={CENTER}
                zoom={16}
                zoomControl={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                  className="db-dark-tiles"
                />
                <ZoomControl position="bottomright" />
                <CircleMarker center={CENTER} radius={14} pathOptions={{ color: '#38bdf8', fillColor: '#38bdf8', fillOpacity: 0.35 }}>
                  <Popup>
                    <b>JN-DL-014</b>
                    <br />
                    {total} vehicles · phase {s?.cycle ?? 0}
                  </Popup>
                </CircleMarker>
                {DIRS.map((d) => {
                  const a = s?.approaches[d];
                  return (
                    <CircleMarker
                      key={d}
                      center={[CENTER[0] + OFFSET[d][0], CENTER[1] + OFFSET[d][1]]}
                      radius={6 + Math.min(10, a?.count ?? 0)}
                      pathOptions={{ color: sigColor(a?.signal), fillColor: sigColor(a?.signal), fillOpacity: 0.55 }}
                    >
                      <Popup>
                        <b>{DIR_HI[d]} approach</b>
                        <br />
                        {a?.count ?? 0} vehicles · {DENSITY_LABEL[a?.density ?? 'empty']} · {a?.signal ?? 'red'}
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Active emergency events</h3>
                <p>Priority response queue</p>
              </div>
              <span className="count-badge">{String(emDir ? 1 : 0).padStart(2, '0')}</span>
            </div>
            <div className="emergency-list">
              {emDir ? (
                <div className="emergency-row">
                  <span className="emergency-icon">
                    <Siren size={16} />
                  </span>
                  <div className="emergency-info">
                    <strong>Emergency vehicle · {DIR_HI[emDir]} approach</strong>
                    <small>{s?.emergency.active ? 'Green corridor active' : 'Clearing junction'}</small>
                  </div>
                  <span className="badge badge-red">ACTIVE</span>
                </div>
              ) : (
                <div className="emergency-row">
                  <span className="emergency-icon" style={{ background: '#153a32', color: '#6ee7b7' }}>
                    <Siren size={16} />
                  </span>
                  <div className="emergency-info">
                    <strong>No active emergency</strong>
                    <small>{s?.emergency.total ?? 0} corridors granted this session</small>
                  </div>
                  <span className="badge badge-green">STANDBY</span>
                </div>
              )}
              {(s?.incidents ?? []).slice(0, 3).map((i) => (
                <div className="emergency-row" key={i.id}>
                  <span className="emergency-icon" style={{ background: '#40341e', color: '#f8ca6b' }}>
                    <AlertTriangle size={16} />
                  </span>
                  <div className="emergency-info">
                    <strong>
                      {i.type} · {DIR_HI[i.approach]}
                    </strong>
                    <small>{i.message}</small>
                  </div>
                  <span className="badge badge-amber">{i.severity.toUpperCase()}</span>
                </div>
              ))}
            </div>
            <div className="panel-divider" />
            <div className="signal-mini">
              <div className="signal-light">
                <i className={s?.phase !== 'green' && s?.phase !== 'yellow' ? 'red' : ''} />
                <i style={s?.phase === 'yellow' ? { background: '#fbbf24', boxShadow: '0 0 8px #fbbf24' } : undefined} />
                <i style={s?.phase === 'green' ? { background: '#34d399', boxShadow: '0 0 8px #34d399' } : undefined} />
              </div>
              <div>
                <strong>
                  {s?.phase === 'green' ? `${DIR_HI[s.current]} approach green` : s ? 'Clearing (amber / all-red)' : 'Signal offline'}
                </strong>
                <p>{s?.mode === 'fixed' ? 'Fixed 30s timer' : 'AI adaptive control'} · planned {s?.planned_green ?? 0}s</p>
                <small>
                  Time left <b>{s ? Math.ceil(s.phase_left) : 0}s</b>
                </small>
              </div>
            </div>
            <div className="panel-divider" />
            <Link to="/signals/smart-junction" className="btn btn-primary full">
              <Zap size={14} /> Open Smart Junction control room <ArrowRight size={14} />
            </Link>
          </section>
        </div>

        <div className="content-grid equal">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Junction status</h3>
                <p>Live approach health at JN-DL-014</p>
              </div>
            </div>
            <div className="junction-list">
              {DIRS.map((d) => {
                const a = s?.approaches[d];
                return (
                  <div className="junction-row" key={d}>
                    <span className="junction-pin" style={{ color: DIR_COLOR[d] }}>
                      <GitFork size={14} />
                    </span>
                    <div className="junction-name">
                      <strong>{DIR_HI[d]} approach</strong>
                      <small>
                        {a?.label ?? '—'} · wait {a?.wait ?? 0}s · AI green {a?.suggested_green ?? 0}s
                        {a?.blocked ? ` · BLOCKED (${a.blocked})` : ''}
                      </small>
                    </div>
                    <span className={`sj-density d-${a?.density ?? 'empty'}`}>{DENSITY_LABEL[a?.density ?? 'empty']}</span>
                    <div className="junction-count">
                      {a?.count ?? 0}
                      <small>vehicles</small>
                    </div>
                    <span className="status-dot" style={{ background: sigColor(a?.signal), boxShadow: `0 0 8px ${sigColor(a?.signal)}` }} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Recent activity</h3>
                <p>System and operator events</p>
              </div>
            </div>
            <div className="activity-feed">
              {(events ?? []).slice(0, 7).map((e) => {
                const cls = e.kind === 'emergency' || e.severity === 'high' ? 'critical' : e.kind === 'violation' || e.kind === 'incident' ? 'warning' : 'success';
                return (
                  <div className="activity-row" key={e.id}>
                    <span className={`activity-icon ${cls}`}>
                      {e.kind === 'emergency' ? <Siren size={14} /> : e.kind === 'violation' ? <AlertTriangle size={14} /> : <Clock3 size={14} />}
                    </span>
                    <div>
                      <strong>{e.message}</strong>
                      <small>
                        {e.time} · {e.kind}
                      </small>
                    </div>
                  </div>
                );
              })}
              {!events?.length && <div className="empty-state">No activity yet.</div>}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
