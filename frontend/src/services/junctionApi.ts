// Client for the live Smart Junction engine in ai-service (/api/v1/junction).
export const JUNCTION_API = (
  import.meta.env.VITE_JUNCTION_API_URL || 'http://localhost:8001/api/v1'
).replace(/\/$/, '');

export type Dir = 'north' | 'east' | 'south' | 'west';
export const DIRS: Dir[] = ['north', 'east', 'south', 'west'];
export const DIR_HI: Record<Dir, string> = {
  north: 'North',
  east: 'East',
  south: 'South',
  west: 'West',
};
export const DIR_SUB: Record<Dir, string> = {
  north: 'Uttar',
  east: 'Purab',
  south: 'Dakshin',
  west: 'Paschim',
};
export const DIR_COLOR: Record<Dir, string> = {
  north: '#38bdf8',
  east: '#a78bfa',
  south: '#f472b6',
  west: '#fbbf24',
};

export type Density = 'empty' | 'low' | 'medium' | 'high' | 'severe';
export const DENSITY_LABEL: Record<Density, string> = {
  empty: 'Clear',
  low: 'Light',
  medium: 'Moderate',
  high: 'Heavy',
  severe: 'Jammed',
};

export interface Approach {
  count: number;
  pcu: number;
  density: Density;
  vehicle_types: Record<string, number>;
  wait: number;
  signal: 'green' | 'yellow' | 'all_red' | 'red';
  suggested_green: number;
  green_share: number;
  blocked: string | null;
  label: string;
  online: boolean;
}

export interface Decision {
  t: number;
  kind: string;
  approach: Dir;
  green: number;
  message: string;
}

export interface Incident {
  id: number;
  approach: Dir;
  type: string;
  severity: string;
  message: string;
  status: 'open' | 'resolved';
  auto: boolean;
  opened_at: string;
  resolved_at: string | null;
}

export interface JunctionState {
  mode: 'adaptive' | 'fixed';
  time: number;
  current: Dir;
  phase: 'green' | 'yellow' | 'all_red';
  phase_left: number;
  planned_green: number;
  cycle: number;
  emergency: { active: Dir | null; pending: Dir | null; total: number };
  approaches: Record<Dir, Approach>;
  metrics: {
    delay_adaptive: number;
    delay_fixed: number;
    delay_saved_percent: number;
    fixed_green: number;
    min_green: number;
    max_green: number;
  };
  decisions: Decision[];
  status: string;
  error: string | null;
  running: boolean;
  detector_fps: number;
  counters: { violations: number; incidents_open: number; events: number; unique_vehicles: number };
  incidents: Incident[];
}

export type HistoryRow = { t: number } & Record<Dir, number> & {
  delay_adaptive: number;
  delay_fixed: number;
};

export interface JunctionEvent {
  id: number;
  time: string;
  kind: 'emergency' | 'violation' | 'incident' | 'closure' | string;
  approach: Dir;
  severity: 'info' | 'medium' | 'high' | 'critical' | string;
  message: string;
  violation_id?: string;
}

export interface Violation {
  id: string;
  approach: Dir;
  vehicle_type: string;
  confidence: number;
  time: string;
  image: string | null;
  fine_inr: number;
}

export interface Forecast {
  horizon_min: number;
  roads: Record<Dir, { now: number; in_5: number; in_10: number; in_15: number; trend: string }>;
  series: ({ minute: number } & Record<Dir, number>)[];
  advice?: string;
}

export interface Report {
  generated_at: string;
  runtime_seconds: number;
  mode: string;
  cycles: number;
  metrics: JunctionState['metrics'];
  emergencies: number;
  violations: number;
  fines_inr: number;
  incidents: Incident[];
  roads: Record<
    Dir,
    {
      label: string;
      avg_count: number;
      peak_count: number;
      green_seconds: number;
      unique_vehicles: number;
      violations: number;
    }
  >;
  forecast: Forecast;
}

async function call<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${JUNCTION_API}/junction${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      detail = (await res.json()).detail ?? detail;
    } catch {
      /* not json */
    }
    throw new Error(detail);
  }
  return res.json();
}

const post = (path: string, body?: unknown) =>
  call(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });

export const junctionApi = {
  state: () => call<{ data: JunctionState }>('/state').then((r) => r.data),
  history: () => call<{ data: HistoryRow[] }>('/history').then((r) => r.data),
  events: (limit = 50) => call<{ data: JunctionEvent[] }>(`/events?limit=${limit}`).then((r) => r.data),
  violations: () =>
    call<{ data: Violation[]; total: number; fines_inr: number }>('/violations'),
  forecast: () => call<{ data: Forecast }>('/forecast').then((r) => r.data),
  report: () => call<{ data: Report }>('/report').then((r) => r.data),
  start: () => post('/start'),
  stop: () => post('/stop'),
  mode: (mode: 'adaptive' | 'fixed') => post('/mode', { mode }),
  emergency: (approach: Dir, vehicle: string) => post('/emergency', { approach, vehicle }),
  reportIncident: (approach: Dir, type: string, note: string) =>
    post('/incidents', { approach, type, note, block_road: true }),
  resolveIncident: (id: number) => post(`/incidents/${id}/resolve`),
  reopen: (approach: Dir) => post(`/roads/${approach}/reopen`),
  imageUrl: (path: string) => `${JUNCTION_API}${path}`,
  frameUrl: (dir: Dir) => `${JUNCTION_API}/junction/frame/${dir}`,
};

export function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
