
import { useState } from 'react';

import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Camera,
   Video,
  LayoutDashboard,
  BrainCircuit,
  GitFork,
  ScanEye,
  TrafficCone,
  Siren,
  Route,
  ShieldAlert,
  ClipboardList,
  Workflow,
  ChartNoAxesCombined,
  FileBarChart,
  Settings,
  LogOut,
    Construction,
  ChevronLeft,
} from 'lucide-react';

import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';

const iconMap: any = {
  LayoutDashboard,
  Activity,
  Bell,
  Camera,
  Video,
  BrainCircuit,
  GitFork,
  ScanEye,
  TrafficCone,
  Siren,
  Route,
  ShieldAlert,
  ClipboardList,
  Workflow,
  ChartNoAxesCombined,
    Construction,
  FileBarChart,

  
};


const items = [
  ['Overview', '/dashboard', 'LayoutDashboard'],
  ['Smart Junction (AI)', '/signals/smart-junction', 'TrafficCone'],
  ['Live Traffic', '/traffic/live', 'Activity'],
  ['Video Analytics', '/traffic/video-analytics', 'Video'],
  ['AI Prediction', '/traffic/prediction', 'BrainCircuit'],
  ['Junctions', '/traffic/junctions', 'GitFork'],
  ['Junction Management', '/traffic/junction-management', 'GitFork'],
  ['Vehicle Detection', '/traffic/detection', 'ScanEye'],
  ['Signal Control', '/signals', 'TrafficCone'],
  ['Emergency', '/emergency', 'Siren'],
  ['Green Corridor', '/emergency/corridor', 'Route'],
  ['Accidents', '/accidents', 'ShieldAlert'],
  ['Incident Management', '/accidents/incidents', 'ClipboardList'],
  ['Simulation', '/simulation', 'Workflow'],
  ['Analytics', '/analytics', 'ChartNoAxesCombined'],
  ['Reports', '/reports', 'FileBarChart'],
  ['Notifications', '/notifications', 'Bell'],
  ['Camera Management', '/traffic/cameras', 'Camera'],
  ['Road Closure Management', '/traffic/road-closures', 'Construction'],
  ['Route Optimization', '/traffic/route-optimization', 'Route'],
];


export default function Sidebar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError('');

    try {
      await authService.logout();
      logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout failed:', err);
      setError('Logout failed. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <img src="/logo.svg" alt="TrafficMind" />
        <span className="live-pill">LIVE</span>
      </div>

      <div className="workspace-label">COMMAND CENTER</div>

      <nav>
        {items.map(([label, path, icon]) => {
          const Icon = iconMap[icon];

          return (
            <NavLink
              key={`${label}-${path}`}
              to={path}
end={path === '/accidents' || path === '/signals'}
className={({ isActive }) =>
  `nav-link ${isActive ? 'active' : ''}`
}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Emergency' && <i className="nav-alert" />}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="operator-card">
          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div>
            <strong>{user?.name || 'User'}</strong>
            <small>{user?.role || 'Operator'}</small>
          </div>

          <Settings size={16} />
        </div>

        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="btn btn-primary full"
          onClick={handleLogout}
          disabled={loggingOut}
          style={{ marginTop: '12px' }}
        >
          <LogOut size={16} />
          {loggingOut ? 'Signing out...' : 'Logout'}
        </button>

        <div className="sidebar-foot">
          <span className="pulse-dot" />
          Demo environment
        </div>
      </div>
    </aside>
  );
}
