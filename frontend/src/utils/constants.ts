export const APP_NAME = 'TrafficMind AI';
export const NAV_ITEMS = [
  { label: 'Overview', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Live Traffic', path: '/traffic/live', icon: 'Activity' },
  { label: 'AI Prediction', path: '/traffic/prediction', icon: 'BrainCircuit' },
  { label: 'Junctions', path: '/traffic/junctions', icon: 'GitFork' },
  { label: 'Vehicle Detection', path: '/traffic/detection', icon: 'ScanEye' },
  { label: 'Signal Control', path: '/signals', icon: 'TrafficCone' },
  { label: 'Emergency', path: '/emergency', icon: 'Siren' },
  { label: 'Green Corridor', path: '/emergency/corridor', icon: 'Route' },
  { label: 'Accidents', path: '/accidents', icon: 'ShieldAlert' },
  { label: 'Simulation', path: '/simulation', icon: 'Workflow' },
  { label: 'Analytics', path: '/analytics', icon: 'ChartNoAxesCombined' },
  { label: 'Reports', path: '/reports', icon: 'FileBarChart' }
] as const;
