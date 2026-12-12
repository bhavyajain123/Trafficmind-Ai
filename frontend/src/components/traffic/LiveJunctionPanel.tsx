import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ambulance, ArrowRight, Camera, CheckCircle2, FileDown, Radio, ShieldAlert, Siren } from 'lucide-react';
import { useJunction, usePoll } from '../../hooks/useJunction';
import {
  DENSITY_LABEL,
  DIRS,
  DIR_COLOR,
  DIR_HI,
  junctionApi,
  type Dir,
} from '../../services/junctionApi';
import { downloadJunctionReport } from '../../services/junctionReport';
import '../../pages/signals/smartJunction.css';

type Focus = 'overview' | 'emergency' | 'accidents' | 'reports';

const TITLES: Record<Focus, string> = {
  overview: 'Smart Junction JN-DL-014 · live',
  emergency: 'Emergency green corridor · JN-DL-014',
  accidents: 'Incidents & red-light violations · JN-DL-014',
  reports: 'Smart Junction performance · JN-DL-014',
};

/**
 * Compact live view of the AI junction engine, reused on Dashboard,
 * Live Traffic, Signal Control, Emergency, Accidents and Reports pages.
 */
export default function LiveJunctionPanel({ focus = 'overview' }: { focus?: Focus }) {
  const { state: s, error, refresh } = useJunction({ interval: 1000 });
  const [msg, setMsg] = useState('');
  const vio = usePoll(junctionApi.violations, focus === 'accidents' ? 3000 : 60000);
  const emDir = s?.emergency.active || s?.emergency.pending;

  const offline = error || !s;
  const stopped = s && !s.running;

  const emergency = async (d: Dir) => {
    try {
      const r = (await junctionApi.emergency(d, 'ambulance')) as { message: string };
      setMsg(r.message);
      refresh();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <section className="sj-mini">
      <div className="sj-mini-head">
        <div>
          <span className={`sj-mini-live ${s?.status === 'live' ? 'on' : ''}`}>
            <Radio size={13} /> {s?.status === 'live' ? 'AI LIVE' : offline ? 'OFFLINE' : (s?.status ?? '').toUpperCase()}
          </span>
          <h3>{TITLES[focus]}</h3>
        </div>
        <div className="sj-mini-actions">
          {focus === 'reports' && s?.running && (
            <button className="sj-run" onClick={() => downloadJunctionReport().catch((e) => setMsg(String(e)))}>
              <FileDown size={14} /> PDF report
            </button>
          )}
          <Link to="/signals/smart-junction" className="sj-run primary">
            Open control room <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {offline && (
        <p className="sj-muted" style={{ margin: 0 }}>
          AI service is offline. Start it from the <code>ai-service</code> folder:{' '}
          <code>python -m uvicorn app.main:app --port 8001</code>
        </p>
      )}
      {stopped && (
        <p className="sj-muted" style={{ margin: 0 }}>
          Junction controller is stopped.{' '}
          <button className="sj-link" onClick={() => junctionApi.start().then(refresh)}>
            Start it
          </button>
        </p>
      )}

      {s?.running && (
        <>
          {emDir && (
            <div className="sj-em-bar" style={{ marginBottom: 10 }}>
              <Siren size={16} /> Emergency vehicle on {DIR_HI[emDir]} approach · green corridor engaged
            </div>
          )}
          <div className="sj-mini-roads">
            {DIRS.map((d) => {
              const a = s.approaches[d];
              const sig = a.signal === 'all_red' ? 'red' : a.signal;
              return (
                <div key={d} className={`sj-mini-road sig-${sig} ${a.blocked ? 'blocked' : ''}`}>
                  <span className={`sj-mini-lamp ${sig}`} />
                  <div className="nm" style={{ color: DIR_COLOR[d] }}>
                    {DIR_HI[d]} approach
                  </div>
                  <div className="ct">
                    <strong>{a.count}</strong> vehicles
                  </div>
                  <span className={`sj-density d-${a.density}`}>
                    {a.blocked ? 'Blocked' : DENSITY_LABEL[a.density]}
                  </span>
                  <div className="sub">
                    {s.current === d && s.phase === 'green'
                      ? `GREEN · ${Math.ceil(s.phase_left)}s left`
                      : `Red · wait ${a.wait}s`}
                  </div>
                  {focus === 'emergency' && (
                    <button className="sj-em-btn" onClick={() => emergency(d)}>
                      <Ambulance size={13} /> Ambulance
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="sj-mini-stats">
            <div>
              <span>Delay reduction</span>
              <b className={s.metrics.delay_saved_percent > 0 ? 'good' : ''}>
                {s.metrics.delay_saved_percent > 0 ? `${s.metrics.delay_saved_percent}%` : '—'}
              </b>
            </div>
            <div>
              <span>Mode</span>
              <b>{s.mode === 'adaptive' ? 'AI Adaptive' : 'Fixed timer'}</b>
            </div>
            <div>
              <span>Emergencies</span>
              <b>{s.emergency.total}</b>
            </div>
            <div>
              <span>Violations</span>
              <b>{s.counters.violations}</b>
            </div>
            <div>
              <span>Open incidents</span>
              <b>{s.counters.incidents_open}</b>
            </div>
          </div>

          {focus === 'accidents' && (
            <div className="sj-mini-split">
              <div>
                <h4>
                  <ShieldAlert size={14} /> Open incidents
                </h4>
                <ul className="sj-inc">
                  {s.incidents.map((i) => (
                    <li key={i.id} className={`sev-${i.severity}`}>
                      <span className="dot" style={{ background: DIR_COLOR[i.approach] }} />
                      <div>
                        <b>
                          {i.type.toUpperCase()} · {DIR_HI[i.approach]}
                        </b>
                        <span>{i.message}</span>
                      </div>
                      <button onClick={() => junctionApi.resolveIncident(i.id).then(refresh)}>
                        <CheckCircle2 size={13} /> Resolve
                      </button>
                    </li>
                  ))}
                  {!s.incidents.length && <li className="sj-ok">All approaches clear</li>}
                </ul>
              </div>
              <div>
                <h4>
                  <Camera size={14} /> Latest red-light violations
                </h4>
                <div className="sj-vio-grid">
                  {(vio.data?.data ?? []).slice(0, 6).map((v) => (
                    <div key={v.id} className="sj-vio">
                      {v.image ? <img src={junctionApi.imageUrl(v.image)} alt={v.vehicle_type} /> : <div className="ph" />}
                      <span className="fine">₹{v.fine_inr}</span>
                      <div className="info">
                        <b>{v.vehicle_type}</b> · {DIR_HI[v.approach]}
                        <small>
                          {v.time}
                        </small>
                      </div>
                    </div>
                  ))}
                  {!vio.data?.data?.length && <div className="sj-muted">No violations recorded yet.</div>}
                </div>
              </div>
            </div>
          )}
          {msg && <div className="sj-note">{msg}</div>}
        </>
      )}
    </section>
  );
}
