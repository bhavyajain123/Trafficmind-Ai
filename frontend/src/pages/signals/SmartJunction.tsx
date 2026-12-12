import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Ambulance,
  BrainCircuit,
  Camera,
  Car,
  CheckCircle2,
  ChevronRight,
  Cpu,
  FileDown,
  Gauge,
  ListTree,
  MapPin,
  OctagonAlert,
  Pause,
  Play,
  Scale,
  ShieldAlert,
  Siren,
  Timer,
  TrendingDown,
  TrendingUp,
  VideoOff,
  Zap,
} from 'lucide-react';
import { useJunction, usePoll } from '../../hooks/useJunction';
import {
  DENSITY_LABEL,
  DIRS,
  DIR_COLOR,
  DIR_HI,
  DIR_SUB,
  JUNCTION_API,
  fmtTime,
  junctionApi,
  type Approach,
  type Dir,
  type HistoryRow,
  type JunctionState,
} from '../../services/junctionApi';
import { downloadJunctionReport } from '../../services/junctionReport';
import './smartJunction.css';

const tooltipStyle = {
  background: 'rgba(8,16,29,.96)',
  border: '1px solid rgba(148,163,184,.2)',
  borderRadius: 10,
  fontSize: 12,
};
const PHASE_TOTAL = { yellow: 3, all_red: 2 };

/* ------------------------------------------------------------------ */
/* building blocks                                                     */
/* ------------------------------------------------------------------ */

function Card({
  icon,
  title,
  subtitle,
  accent,
  right,
  className = '',
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  accent?: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`sj-card ${className}`} style={{ '--accent': accent } as CSSProperties}>
      <div className="sj-card-head">
        <div className="sj-card-icon">{icon}</div>
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {right && <div className="right">{right}</div>}
      </div>
      {children}
    </div>
  );
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="sj-section-title">
      <h2>{title}</h2>
      {hint && <span>{hint}</span>}
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  sub,
  accent,
  spark,
  good,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  sub?: string;
  accent: string;
  spark?: number[];
  good?: boolean;
}) {
  const data = (spark ?? []).map((v, i) => ({ i, v }));
  return (
    <div className={`sj-kpi ${good ? 'good' : ''}`} style={{ '--accent': accent } as CSSProperties}>
      <div className="sj-kpi-top">
        <span className="sj-kpi-label">{label}</span>
        <span className="sj-kpi-icon">{icon}</span>
      </div>
      <div className="sj-kpi-value">{value}</div>
      {sub && <div className="sj-kpi-sub">{sub}</div>}
      {data.length > 2 && (
        <div className="sj-kpi-spark">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}>
              <defs>
                <linearGradient id={`sp-${label.replace(/\W/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={accent} stopOpacity={0.35} />
                  <stop offset="1" stopColor={accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                dataKey="v"
                type="monotone"
                stroke={accent}
                strokeWidth={1.6}
                fill={`url(#sp-${label.replace(/\W/g, '')})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function SignalHead({ signal }: { signal: Approach['signal'] }) {
  const on = signal === 'all_red' ? 'red' : signal;
  return (
    <span className="sj-head">
      <span className={`sj-lamp red ${on === 'red' ? 'on' : ''}`} />
      <span className={`sj-lamp yellow ${on === 'yellow' ? 'on' : ''}`} />
      <span className={`sj-lamp green ${on === 'green' ? 'on' : ''}`} />
    </span>
  );
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/* ------------------------------------------------------------------ */
/* camera tile                                                         */
/* ------------------------------------------------------------------ */

function CameraTile({
  dir,
  a,
  running,
  isCurrent,
  phaseLeft,
  emergency,
}: {
  dir: Dir;
  a?: Approach;
  running: boolean;
  isCurrent: boolean;
  phaseLeft: number;
  emergency: boolean;
}) {
  // Short snapshot requests (~10 fps) instead of a long MJPEG connection,
  // so 4 cameras never hit the browser's 6-connections-per-host limit.
  const [src, setSrc] = useState('');
  const clock = useClock();
  useEffect(() => {
    if (!running) return;
    let alive = true;
    let url = '';
    const loop = async () => {
      while (alive) {
        const t0 = performance.now();
        try {
          const res = await fetch(junctionApi.frameUrl(dir), { cache: 'no-store' });
          if (res.ok) {
            const next = URL.createObjectURL(await res.blob());
            if (!alive) {
              URL.revokeObjectURL(next);
              break;
            }
            setSrc(next);
            if (url) URL.revokeObjectURL(url);
            url = next;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, Math.max(0, 100 - (performance.now() - t0))));
      }
    };
    loop();
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [running, dir]);

  const sig = a?.signal === 'all_red' ? 'red' : (a?.signal ?? 'red');
  const types = Object.entries(a?.vehicle_types ?? {}).sort((x, y) => y[1] - x[1]);
  const load = Math.min(100, ((a?.pcu ?? 0) / 30) * 100);
  const loadColor =
    load > 66 ? '#ef4444' : load > 40 ? '#f97316' : load > 20 ? '#facc15' : '#22c55e';

  return (
    <div
      className={`sj-cam sj-cam-${dir} sig-${a?.signal ?? 'red'} ${emergency ? 'is-emergency' : ''} ${
        a?.blocked ? 'is-blocked' : ''
      }`}
    >
      <div className="sj-cam-video">
        {running && src ? (
          <img src={src} alt={`${dir} camera`} />
        ) : (
          <div className="sj-cam-off">
            <VideoOff size={22} /> No signal
          </div>
        )}
        <span className="sj-hud-corner tl" />
        <span className="sj-hud-corner tr" />
        <span className="sj-hud-corner bl" />
        <span className="sj-hud-corner br" />
        <div className="sj-cam-top">
          <span className="sj-tag rec">
            <span className="sj-live-dot" /> Rec
          </span>
          <span className="sj-tag">CAM-0{DIRS.indexOf(dir) + 1} · {DIR_HI[dir]}</span>
          <span className={`sj-tag sig ${sig}`}>
            <SignalHead signal={a?.signal ?? 'red'} />
            {isCurrent ? `GREEN ${Math.ceil(phaseLeft)}s` : sig === 'yellow' ? 'AMBER' : 'STOP'}
          </span>
        </div>
        {emergency && (
          <div className="sj-cam-banner em">
            <Siren size={15} /> Emergency priority
          </div>
        )}
        {a?.blocked && (
          <div className="sj-cam-banner bl">
            <OctagonAlert size={15} /> Road blocked · {a.blocked}
          </div>
        )}
        <div className="sj-cam-bottom">
          <span className="sj-tag">{a?.label ?? '—'}</span>
          <span className="sj-tag">
            {clock.toLocaleTimeString('en-IN', { hour12: false })} IST
          </span>
        </div>
      </div>
      <div className="sj-cam-info">
        <div>
          <div className="sj-cam-dir">
            <i style={{ background: DIR_COLOR[dir] }} />
            {DIR_HI[dir]} approach <small>{DIR_SUB[dir]}</small>
          </div>
          <div className="sj-cam-sub">
            {a ? `Waiting ${a.wait}s · AI green ${a.suggested_green}s · PCU ${a.pcu}` : '—'}
          </div>
        </div>
        <div className="sj-cam-count">
          <div>
            <strong>{a?.count ?? 0}</strong>
            <span>vehicles</span>
          </div>
          <span className={`sj-density d-${a?.density ?? 'empty'}`}>
            {DENSITY_LABEL[a?.density ?? 'empty']}
          </span>
        </div>
        <div className="sj-loadbar">
          <i style={{ width: `${load}%`, background: loadColor }} />
        </div>
        <div className="sj-types">
          {types.map(([t, n]) => (
            <span key={t} className="sj-type">
              {t}
              <b>{n}</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* junction map                                                        */
/* ------------------------------------------------------------------ */

function Queue({ dir, count, color }: { dir: Dir; count: number; color: string }) {
  const n = Math.min(12, count);
  const cars = Array.from({ length: n });
  // queue grows away from the stop line, in the incoming lane
  return (
    <g>
      {cars.map((_, i) => {
        const gap = 12;
        if (dir === 'north') return <rect key={i} x={161} y={128 - i * gap} width={20} height={9} rx={2.5} fill={color} className="sj-veh" />;
        if (dir === 'south') return <rect key={i} x={219} y={263 + i * gap} width={20} height={9} rx={2.5} fill={color} className="sj-veh" />;
        if (dir === 'east') return <rect key={i} x={263 + i * gap} y={161} width={9} height={20} rx={2.5} fill={color} className="sj-veh" />;
        return <rect key={i} x={128 - i * gap} y={219} width={9} height={20} rx={2.5} fill={color} className="sj-veh" />;
      })}
    </g>
  );
}

function Zebra({ x, y, w, h, vertical }: { x: number; y: number; w: number; h: number; vertical?: boolean }) {
  const stripes = Array.from({ length: 7 });
  return (
    <g fill="#e2e8f0" opacity=".28">
      {stripes.map((_, i) =>
        vertical ? (
          <rect key={i} x={x} y={y + 4 + i * 13} width={w} height={7} />
        ) : (
          <rect key={i} x={x + 4 + i * 13} y={y} width={7} height={h} />
        ),
      )}
    </g>
  );
}

function JunctionMap({ s }: { s: JunctionState | null }) {
  const lampColor = (d: Dir) => {
    const sig = s?.approaches[d]?.signal ?? 'red';
    if (sig === 'green') return '#22c55e';
    if (sig === 'yellow') return '#facc15';
    return '#ef4444';
  };
  const blocked = (d: Dir) => !!s?.approaches[d]?.blocked;
  const cur = s?.current;
  const green = s?.phase === 'green';
  const em = s?.emergency.active || s?.emergency.pending;

  const total =
    s?.phase === 'green' ? s.planned_green || 1 : PHASE_TOTAL[(s?.phase as 'yellow' | 'all_red') ?? 'all_red'] || 1;
  const frac = s ? Math.max(0, Math.min(1, s.phase_left / total)) : 0;
  const R = 52;
  const C = 2 * Math.PI * R;
  const ringColor = em ? '#ef4444' : s?.phase === 'green' ? '#22c55e' : s?.phase === 'yellow' ? '#facc15' : '#ef4444';

  return (
    <div className="sj-map">
      <div className="sj-map-head">
        <span>
          <MapPin size={11} style={{ verticalAlign: -1 }} /> Junction view
        </span>
        <span>Phase {s?.cycle ?? 0}</span>
      </div>
      <div className="sj-map-body">
        <svg viewBox="0 0 400 400">
          {/* sidewalks */}
          <rect x="140" y="0" width="120" height="400" fill="#132235" />
          <rect x="0" y="140" width="400" height="120" fill="#132235" />
          {/* roads */}
          <rect x="150" y="0" width="100" height="400" fill="#1a2738" />
          <rect x="0" y="150" width="400" height="100" fill="#1a2738" />
          <rect x="150" y="150" width="100" height="100" fill="#1e2d40" />
          {/* centre lines */}
          <line x1="200" y1="0" x2="200" y2="118" stroke="#facc15" strokeOpacity=".5" strokeWidth="1.5" />
          <line x1="200" y1="282" x2="200" y2="400" stroke="#facc15" strokeOpacity=".5" strokeWidth="1.5" />
          <line x1="0" y1="200" x2="118" y2="200" stroke="#facc15" strokeOpacity=".5" strokeWidth="1.5" />
          <line x1="282" y1="200" x2="400" y2="200" stroke="#facc15" strokeOpacity=".5" strokeWidth="1.5" />
          {/* lane dashes */}
          {[175, 225].map((x) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2="118" stroke="#e2e8f0" strokeOpacity=".18" strokeDasharray="8 10" />
              <line x1={x} y1="282" x2={x} y2="400" stroke="#e2e8f0" strokeOpacity=".18" strokeDasharray="8 10" />
              <line x1="0" y1={x} x2="118" y2={x} stroke="#e2e8f0" strokeOpacity=".18" strokeDasharray="8 10" />
              <line x1="282" y1={x} x2="400" y2={x} stroke="#e2e8f0" strokeOpacity=".18" strokeDasharray="8 10" />
            </g>
          ))}
          {/* zebra crossings */}
          <Zebra x={150} y={120} w={100} h={16} />
          <Zebra x={150} y={264} w={100} h={16} />
          <Zebra x={120} y={150} w={16} h={100} vertical />
          <Zebra x={264} y={150} w={16} h={100} vertical />
          {/* stop lines */}
          <line x1="152" y1="140" x2="198" y2="140" stroke="#fff" strokeWidth="2.5" strokeOpacity=".7" />
          <line x1="202" y1="260" x2="248" y2="260" stroke="#fff" strokeWidth="2.5" strokeOpacity=".7" />
          <line x1="260" y1="152" x2="260" y2="198" stroke="#fff" strokeWidth="2.5" strokeOpacity=".7" />
          <line x1="140" y1="202" x2="140" y2="248" stroke="#fff" strokeWidth="2.5" strokeOpacity=".7" />

          {/* queued vehicles (live count) */}
          {DIRS.map((d) => (
            <Queue key={d} dir={d} count={s?.approaches[d]?.count ?? 0} color={DIR_COLOR[d]} />
          ))}

          {blocked('north') && <text x="186" y="70" textAnchor="middle" className="sj-block">✕</text>}
          {blocked('south') && <text x="214" y="350" textAnchor="middle" className="sj-block">✕</text>}
          {blocked('east') && <text x="335" y="182" textAnchor="middle" className="sj-block">✕</text>}
          {blocked('west') && <text x="65" y="240" textAnchor="middle" className="sj-block">✕</text>}

          {green && cur === 'north' && <path d="M171 10 L171 390" className={`sj-flow ${em ? 'em' : ''}`} />}
          {green && cur === 'south' && <path d="M229 390 L229 10" className={`sj-flow ${em ? 'em' : ''}`} />}
          {green && cur === 'east' && <path d="M390 171 L10 171" className={`sj-flow ${em ? 'em' : ''}`} />}
          {green && cur === 'west' && <path d="M10 229 L390 229" className={`sj-flow ${em ? 'em' : ''}`} />}

          {/* signal poles */}
          {(
            [
              ['north', 138, 128],
              ['south', 262, 272],
              ['east', 272, 138],
              ['west', 128, 262],
            ] as [Dir, number, number][]
          ).map(([d, x, y]) => (
            <g key={d}>
              <circle cx={x} cy={y} r="11" fill="#05080d" stroke="#1f2937" />
              <circle cx={x} cy={y} r="6.5" fill={lampColor(d)} style={{ filter: `drop-shadow(0 0 6px ${lampColor(d)})` }} className="sj-glow" />
            </g>
          ))}

          <text x="200" y="16" textAnchor="middle" className="sj-maplbl">N · {s?.approaches.north?.count ?? 0}</text>
          <text x="200" y="396" textAnchor="middle" className="sj-maplbl">S · {s?.approaches.south?.count ?? 0}</text>
          <text x="394" y="140" textAnchor="end" className="sj-maplbl">E · {s?.approaches.east?.count ?? 0}</text>
          <text x="6" y="140" className="sj-maplbl">W · {s?.approaches.west?.count ?? 0}</text>
        </svg>
        <div className="sj-center">
          <svg className="sj-ring" viewBox="0 0 120 120">
            <circle className="bg" cx="60" cy="60" r={R} />
            <circle
              className="fg"
              cx="60"
              cy="60"
              r={R}
              stroke={ringColor}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - frac)}
              style={{ filter: `drop-shadow(0 0 5px ${ringColor})` }}
            />
          </svg>
          <div className="sj-center-dir">
            {s ? (s.phase === 'green' ? DIR_HI[s.current] : s.phase === 'yellow' ? 'Amber' : 'All red') : '—'}
          </div>
          <div className="sj-center-time">{s ? Math.ceil(s.phase_left) : '--'}</div>
          <div className="sj-center-sub">{em ? 'Emergency' : s?.phase === 'green' ? 'sec green' : 'clearing'}</div>
        </div>
      </div>
      <div className="sj-map-foot">
        <div>
          <span>Planned green</span>
          <b>{s?.planned_green ?? 0}s</b>
        </div>
        <div>
          <span>Range</span>
          <b>
            {s?.metrics.min_green ?? 10}–{s?.metrics.max_green ?? 60}s
          </b>
        </div>
        <div>
          <span>Controller</span>
          <b style={{ color: s?.mode === 'fixed' ? '#fb923c' : '#22d3ee' }}>
            {s?.mode === 'fixed' ? 'Fixed' : 'AI'}
          </b>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* operations panels                                                   */
/* ------------------------------------------------------------------ */

function EmergencyPanel({ s, onDone }: { s: JunctionState | null; onDone: () => void }) {
  const [vehicle, setVehicle] = useState('ambulance');
  const [msg, setMsg] = useState('');
  const fire = async (d: Dir) => {
    try {
      const r = (await junctionApi.emergency(d, vehicle)) as { message: string };
      setMsg(r.message);
      onDone();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const active = s?.emergency.active || s?.emergency.pending;
  return (
    <Card
      icon={<Ambulance size={17} />}
      title="Emergency green corridor"
      subtitle="Pre-empt the cycle for an approaching emergency vehicle"
      accent="#ef4444"
      className={active ? 'sj-em-active' : ''}
      right={active ? <span className="sj-badge red">Active</span> : <span className="sj-badge">Standby</span>}
    >
      <div className="sj-seg">
        {[
          ['ambulance', '🚑 Ambulance'],
          ['fire_truck', '🚒 Fire'],
          ['police', '🚓 Police'],
        ].map(([v, l]) => (
          <button key={v} className={vehicle === v ? 'on' : ''} onClick={() => setVehicle(v)}>
            {l}
          </button>
        ))}
      </div>
      <div className="sj-em-grid">
        {DIRS.map((d) => (
          <button key={d} className="sj-em-btn" disabled={!s?.running} onClick={() => fire(d)}>
            <span className="bar" style={{ background: DIR_COLOR[d] }} />
            {DIR_HI[d]} approach
            <ChevronRight size={15} className="go" />
          </button>
        ))}
      </div>
      {active ? (
        <div className="sj-note em">
          <Siren size={14} /> {DIR_HI[active]}:{' '}
          {s?.emergency.active ? 'corridor green active' : 'clearing junction (amber → all-red)…'}
        </div>
      ) : (
        msg && <div className="sj-note">{msg}</div>
      )}
      <div className="sj-foot">
        <span>Safe sequence: amber 3s → all-red 2s → green 25s</span>
        <span>
          Today <b>{s?.emergency.total ?? 0}</b>
        </span>
      </div>
    </Card>
  );
}

function IncidentPanel({ s, onDone }: { s: JunctionState | null; onDone: () => void }) {
  const [road, setRoad] = useState<Dir>('north');
  const [type, setType] = useState('accident');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    try {
      await junctionApi.reportIncident(road, type, note);
      setNote('');
      setErr('');
      onDone();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const open = s?.incidents ?? [];
  return (
    <Card
      icon={<ShieldAlert size={17} />}
      title="Incidents & road closures"
      subtitle="AI flags jams (60s+) and queues that don't move on green"
      accent="#eab308"
      right={<span className={`sj-badge ${open.length ? 'red' : 'live'}`}>{open.length} open</span>}
    >
      <div className="sj-form">
        <select value={road} onChange={(e) => setRoad(e.target.value as Dir)}>
          {DIRS.map((d) => (
            <option key={d} value={d}>
              {DIR_HI[d]} approach
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="accident">Accident</option>
          <option value="breakdown">Breakdown</option>
          <option value="closure">Road closure / VIP</option>
        </select>
        <input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <button onClick={submit} disabled={!s?.running}>
          Report & block road
        </button>
      </div>
      {err && <div className="sj-note bad">{err}</div>}
      <ul className="sj-inc">
        {open.map((i) => (
          <li key={i.id} className={`sev-${i.severity}`}>
            <span className="dot" style={{ background: DIR_COLOR[i.approach] }} />
            <div>
              <b>
                {i.type.toUpperCase()} · {DIR_HI[i.approach]}
              </b>
              <span>
                {i.message} · {i.opened_at} · {i.auto ? 'AI detected' : 'operator'}
              </span>
            </div>
            <button
              onClick={async () => {
                await junctionApi.resolveIncident(i.id);
                onDone();
              }}
            >
              <CheckCircle2 size={13} /> Resolve
            </button>
          </li>
        ))}
        {!open.length && <li className="sj-ok">All approaches clear</li>}
      </ul>
    </Card>
  );
}

function ViolationPanel() {
  const { data } = usePoll(junctionApi.violations, 3000);
  const list = data?.data ?? [];
  const twoW = list.filter((v) => v.vehicle_type === 'motorcycle' || v.vehicle_type === 'bicycle').length;
  return (
    <Card
      icon={<Camera size={17} />}
      title="Red-light violations"
      subtitle="Stop-line crossing on red · evidence snapshot · auto e-challan"
      accent="#f97316"
      right={<span className="sj-badge">Rate-limited in demo</span>}
    >
      <div className="sj-vio-stats">
        <div>
          <strong>{data?.total ?? 0}</strong>
          <span>Violations</span>
        </div>
        <div>
          <strong>₹{(data?.fines_inr ?? 0).toLocaleString('en-IN')}</strong>
          <span>Fines issued</span>
        </div>
        <div>
          <strong>{twoW}</strong>
          <span>Two-wheelers</span>
        </div>
      </div>
      <div className="sj-vio-grid">
        {list.slice(0, 12).map((v) => (
          <div key={v.id} className="sj-vio">
            {v.image ? <img src={junctionApi.imageUrl(v.image)} alt={v.vehicle_type} /> : <div className="ph" />}
            <span className="fine">₹{v.fine_inr}</span>
            <div className="info">
              <b>{v.vehicle_type}</b>
              <small>
                <span style={{ color: DIR_COLOR[v.approach] }}>{DIR_HI[v.approach]}</span> · {v.time}
              </small>
            </div>
          </div>
        ))}
        {!list.length && <div className="sj-muted">No violations recorded yet.</div>}
      </div>
    </Card>
  );
}

function ForecastPanel() {
  const { data } = usePoll(junctionApi.forecast, 5000);
  const roads = data?.roads;
  return (
    <Card
      icon={<TrendingUp size={17} />}
      title="15-minute demand forecast"
      subtitle="Trend model on the last ~3 minutes of counts"
      accent="#a78bfa"
    >
      {!roads || !Object.keys(roads).length ? (
        <div className="sj-muted">Collecting data for the forecast…</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={170}>
            <LineChart data={data?.series ?? []} margin={{ left: -18, right: 6, top: 6 }}>
              <CartesianGrid stroke="rgba(148,163,184,.1)" strokeDasharray="3 3" />
              <XAxis dataKey="minute" stroke="#5b6b82" fontSize={10} tickFormatter={(m) => `+${m}m`} />
              <YAxis stroke="#5b6b82" fontSize={10} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(m) => `+${m} min`} />
              {DIRS.map((d) => (
                <Line key={d} dataKey={d} name={DIR_HI[d]} stroke={DIR_COLOR[d]} dot={false} strokeWidth={2} isAnimationActive={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <table className="sj-table">
            <thead>
              <tr>
                <th>Approach</th>
                <th>Now</th>
                <th>+5m</th>
                <th>+15m</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {DIRS.map((d) => (
                <tr key={d}>
                  <td style={{ color: DIR_COLOR[d] }}>{DIR_HI[d]}</td>
                  <td>{roads[d].now}</td>
                  <td>{roads[d].in_5}</td>
                  <td>{roads[d].in_15}</td>
                  <td>
                    <span className={`sj-trend tr-${roads[d].trend}`}>{roads[d].trend}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.advice && (
            <div className="sj-note">
              <BrainCircuit size={14} /> {data.advice}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function EventFeed() {
  const { data } = usePoll(() => junctionApi.events(30), 2000);
  return (
    <Card
      icon={<Activity size={17} />}
      title="Live alert stream"
      subtitle="Emergencies, violations, incidents, closures"
      accent="#22d3ee"
      right={<span className="sj-badge live">Live</span>}
    >
      <ul className="sj-log">
        {(data ?? []).map((e) => (
          <li key={e.id} className={`ev-${e.kind} sev-${e.severity}`}>
            <span className="t">{e.time}</span>
            <span className="dot" style={{ background: DIR_COLOR[e.approach] ?? '#64748b' }} />
            <span className="m">
              <span className="kind">{e.kind.toUpperCase()}</span>
              {e.message}
            </span>
          </li>
        ))}
        {!data?.length && <li className="sj-muted">No alerts yet.</li>}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function SmartJunction() {
  const { state: s, error, refresh, markManual } = useJunction({ interval: 500, autoStart: true });
  const { data: hist } = usePoll(junctionApi.history, 2000);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfErr, setPdfErr] = useState('');
  const clock = useClock();

  const toggleRun = async () => {
    setBusy(true);
    markManual();
    try {
      await (s?.running ? junctionApi.stop() : junctionApi.start());
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const setMode = async (mode: 'adaptive' | 'fixed') => {
    await junctionApi.mode(mode);
    refresh();
  };

  const pdf = async () => {
    setPdfBusy(true);
    setPdfErr('');
    try {
      await downloadJunctionReport();
    } catch (e) {
      setPdfErr(`Report failed: ${(e as Error).message}`);
    } finally {
      setPdfBusy(false);
    }
  };

  const totals = useMemo(() => {
    if (!s) return { vehicles: 0, busiest: '—' as string, busiestCount: 0 };
    const vehicles = DIRS.reduce((n, d) => n + (s.approaches[d]?.count ?? 0), 0);
    const b = DIRS.reduce((a, c) => ((s.approaches[a]?.pcu ?? 0) >= (s.approaches[c]?.pcu ?? 0) ? a : c));
    return { vehicles, busiest: DIR_HI[b], busiestCount: s.approaches[b]?.count ?? 0 };
  }, [s]);

  const rows: HistoryRow[] = hist ?? [];
  const sparkTotal = rows.slice(-40).map((h) => DIRS.reduce((n, d) => n + h[d], 0));
  const sparkSaved = rows
    .slice(-40)
    .map((h) => (h.delay_fixed > 0 ? ((h.delay_fixed - h.delay_adaptive) / h.delay_fixed) * 100 : 0));

  const running = !!s?.running;
  const saved = s?.metrics.delay_saved_percent ?? 0;
  const emDir = s?.emergency.active || s?.emergency.pending;
  const statusText: Record<string, string> = {
    live: 'System live',
    loading_model: 'Loading model',
    starting: 'Starting',
    stopped: 'Offline',
    error: 'Fault',
  };

  return (
    <div className="sj-page">
      {/* ---------------- command bar ---------------- */}
      <header className="sj-cmdbar">
        <div className="sj-brand">
          <div className="sj-logo">
            <div>
              <BrainCircuit size={19} />
            </div>
          </div>
          <div className="sj-brand-text">
            <h1>Smart Junction Control</h1>
            <p>
              <span className="sj-chip">JN-DL-014</span>
              <span>
                <MapPin size={11} style={{ verticalAlign: -1 }} /> 4-way signalised chowk · Delhi NCR
              </span>
              <span className="sj-chip">YOLO11 · Adaptive</span>
            </p>
          </div>
        </div>
        <div className="sj-cmd-right">
          <div className="sj-clock">
            <b>{clock.toLocaleTimeString('en-IN', { hour12: false })}</b>
            <span>{clock.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })} · IST</span>
          </div>
          <span className={`sj-status st-${s?.status ?? 'stopped'}`}>
            <span className="sj-live-dot" /> {statusText[s?.status ?? 'stopped'] ?? s?.status}
          </span>
          <div className="sj-toggle">
            <button className={s?.mode === 'adaptive' ? 'on' : ''} onClick={() => setMode('adaptive')} disabled={!running}>
              <Zap size={14} /> AI Adaptive
            </button>
            <button className={s?.mode === 'fixed' ? 'on fixed' : ''} onClick={() => setMode('fixed')} disabled={!running}>
              <Timer size={14} /> Fixed Timer
            </button>
          </div>
          <button className="sj-run" onClick={pdf} disabled={pdfBusy || !running}>
            <FileDown size={15} /> {pdfBusy ? 'Generating…' : 'Export report'}
          </button>
          <button className={`sj-run ${running ? 'danger' : 'primary'}`} onClick={toggleRun} disabled={busy}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Stop' : 'Start'}
          </button>
        </div>
      </header>

      {error && (
        <div className="sj-error">
          Cannot reach the AI service at {JUNCTION_API}. Start it from the <code>ai-service</code> folder:{' '}
          <code>python -m uvicorn app.main:app --port 8001</code>
        </div>
      )}
      {s?.error && <div className="sj-error">{s.error}</div>}
      {pdfErr && <div className="sj-error">{pdfErr}</div>}
      {emDir && (
        <div className="sj-em-bar">
          <Siren size={18} /> Emergency vehicle on {DIR_HI[emDir]} approach · green corridor engaged
        </div>
      )}

      {/* ---------------- KPIs ---------------- */}
      <section className="sj-kpis">
        <Kpi
          icon={<Car size={16} />}
          label="Vehicles in view"
          value={totals.vehicles}
          sub="Across 4 approaches"
          accent="#22d3ee"
          spark={sparkTotal}
        />
        <Kpi
          icon={<Gauge size={16} />}
          label="Busiest approach"
          value={totals.busiest}
          sub={`${totals.busiestCount} vehicles queued`}
          accent="#a78bfa"
        />
        <Kpi
          icon={<TrendingDown size={16} />}
          label="Delay reduction"
          value={saved > 0 ? `${saved}%` : '—'}
          sub="vs fixed 30s timer"
          accent="#22c55e"
          spark={sparkSaved}
          good={saved > 0}
        />
        <Kpi
          icon={<Camera size={16} />}
          label="Violations"
          value={s?.counters?.violations ?? 0}
          sub={`${s?.counters?.incidents_open ?? 0} open incidents`}
          accent="#f97316"
        />
        <Kpi
          icon={<Siren size={16} />}
          label="Emergency priority"
          value={s?.emergency.total ?? 0}
          sub={emDir ? `Active · ${DIR_HI[emDir]}` : 'Standby'}
          accent="#ef4444"
        />
        <Kpi
          icon={<Cpu size={16} />}
          label="Inference"
          value={
            <>
              {s?.detector_fps ?? 0}
              <small>det/s</small>
            </>
          }
          sub={`Uptime ${fmtTime(s?.time ?? 0)} · ${s?.cycle ?? 0} phases`}
          accent="#38bdf8"
        />
      </section>

      {/* ---------------- live junction ---------------- */}
      <SectionTitle title="Live junction" hint="4 CCTV feeds · YOLO vehicle detection · adaptive phase control" />
      <section className="sj-grid">
        {DIRS.map((d) => (
          <CameraTile
            key={d}
            dir={d}
            a={s?.approaches[d]}
            running={running}
            isCurrent={s?.current === d && s?.phase === 'green'}
            phaseLeft={s?.phase_left ?? 0}
            emergency={emDir === d}
          />
        ))}
        <JunctionMap s={s} />
      </section>

      {/* ---------------- operations ---------------- */}
      <SectionTitle title="Operations" hint="Emergency pre-emption · incident management · alerts" />
      <section className="sj-row3">
        <EmergencyPanel s={s} onDone={refresh} />
        <IncidentPanel s={s} onDone={refresh} />
        <EventFeed />
      </section>

      {/* ---------------- performance ---------------- */}
      <SectionTitle title="Performance" hint="Same live traffic, two controllers" />
      <section className="sj-row">
        <Card icon={<Activity size={17} />} title="Vehicle count by approach" subtitle="Live YOLO counts, 2s samples" accent="#22d3ee">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={rows} margin={{ left: -18, right: 6, top: 6 }}>
              <defs>
                {DIRS.map((d) => (
                  <linearGradient key={d} id={`g-${d}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={DIR_COLOR[d]} stopOpacity={0.25} />
                    <stop offset="1" stopColor={DIR_COLOR[d]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,.1)" strokeDasharray="3 3" />
              <XAxis dataKey="t" tickFormatter={(v) => fmtTime(v)} stroke="#5b6b82" fontSize={10} />
              <YAxis stroke="#5b6b82" fontSize={10} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(v) => fmtTime(Number(v))} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              {DIRS.map((d) => (
                <Area
                  key={d}
                  type="monotone"
                  dataKey={d}
                  name={DIR_HI[d]}
                  stroke={DIR_COLOR[d]}
                  fill={`url(#g-${d})`}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card icon={<Scale size={17} />} title="AI vs fixed timer" subtitle="Waiting load = PCU × seconds at red" accent="#22c55e">
          {(() => {
            const a = s?.metrics.delay_adaptive ?? 0;
            const f = s?.metrics.delay_fixed ?? 0;
            const max = Math.max(a, f, 1);
            return (
              <div className="sj-compare">
                <div className={`sj-saved ${saved > 0 ? 'good' : ''}`} style={{ marginBottom: 14 }}>
                  {saved > 0 ? (
                    <>
                      <big>{saved}%</big>less waiting with TrafficMind AI
                    </>
                  ) : (
                    'Collecting comparison data…'
                  )}
                </div>
                <div>
                  <label>
                    <Zap size={13} /> TrafficMind AI
                  </label>
                  <b>{a.toLocaleString('en-IN')}</b>
                  <div className="sj-bar">
                    <i className="ai" style={{ width: `${(a / max) * 100}%` }} />
                  </div>
                </div>
                <div>
                  <label>
                    <Timer size={13} /> Fixed {s?.metrics.fixed_green ?? 30}s timer
                  </label>
                  <b>{f.toLocaleString('en-IN')}</b>
                  <div className="sj-bar">
                    <i className="fx" style={{ width: `${(f / max) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          })()}
          <div className="sj-sub-h">Green time share</div>
          {DIRS.map((d) => {
            const total = DIRS.reduce((n, x) => n + (s?.approaches[x]?.green_share ?? 0), 0) || 1;
            const v = s?.approaches[d]?.green_share ?? 0;
            return (
              <div className="sj-share" key={d}>
                <span style={{ color: DIR_COLOR[d] }}>{DIR_HI[d]}</span>
                <div className="sj-bar">
                  <i style={{ width: `${(v / total) * 100}%`, background: DIR_COLOR[d] }} />
                </div>
                <b>{Math.round((v / total) * 100)}%</b>
              </div>
            );
          })}
        </Card>
      </section>

      {/* ---------------- enforcement & planning ---------------- */}
      <SectionTitle title="Enforcement & planning" />
      <section className="sj-row">
        <ViolationPanel />
        <ForecastPanel />
      </section>

      {/* ---------------- explainability ---------------- */}
      <SectionTitle title="Explainability" hint="Every signal decision, with its reason" />
      <section className="sj-row">
        <Card icon={<ListTree size={17} />} title="AI decision log" subtitle="Why each approach got green, and for how long" accent="#38bdf8">
          <ul className="sj-log">
            {(s?.decisions ?? []).map((d, i) => (
              <li key={`${d.t}-${i}`} className={`k-${d.kind}`}>
                <span className="t">{fmtTime(d.t)}</span>
                <span className="dot" style={{ background: DIR_COLOR[d.approach] }} />
                <span className="m">
                  {d.kind === 'green' && (
                    <b>
                      {DIR_HI[d.approach]} → {d.green}s green ·{' '}
                    </b>
                  )}
                  {d.message}
                </span>
              </li>
            ))}
            {!s?.decisions?.length && <li className="sj-muted">No decisions yet.</li>}
          </ul>
        </Card>

        <Card icon={<BrainCircuit size={17} />} title="Fixed signal vs TrafficMind" accent="#a78bfa">
          <div className="sj-vs">
            <div className="bad">
              <h4>
                <Timer size={14} /> Conventional fixed-time signal
              </h4>
              <ul>
                <li>Every approach gets a fixed 30–60s</li>
                <li>Empty roads still receive green</li>
                <li>Long queues wait for their turn regardless</li>
                <li>Emergency vehicles stuck at red</li>
              </ul>
            </div>
            <div className="good">
              <h4>
                <Zap size={14} /> TrafficMind adaptive control
              </h4>
              <ul>
                <li>
                  Green sized to live demand ({s?.metrics.min_green ?? 10}–{s?.metrics.max_green ?? 60}s)
                </li>
                <li>Empty approaches skipped, green cut when cleared</li>
                <li>Instant green corridor for emergency vehicles</li>
                <li>Blocked roads isolated, red-light jumpers e-challaned</li>
                <li>Fairness cap: no approach red for over 120s</li>
              </ul>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
