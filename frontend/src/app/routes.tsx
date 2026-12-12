import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/common/AppLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import LandingPage from '../pages/landing/LandingPage';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Dashboard from '../pages/dashboard/Dashboard';
import LiveTraffic from '../pages/traffic/LiveTraffic';
import VideoAnalytics from '../pages/traffic/VideoAnalytics';
import TrafficAnalytics from '../pages/traffic/TrafficAnalytics';
import CongestionPrediction from '../pages/traffic/CongestionPrediction';
import JunctionMonitoring from '../pages/traffic/JunctionMonitoring';
import VehicleDetection from '../pages/traffic/VehicleDetection';
import SignalManagement from '../pages/signals/SignalManagement';
import AdaptiveControl from '../pages/signals/AdaptiveControl';
import SignalSimulation from '../pages/signals/SignalSimulation';
import SmartJunction from '../pages/signals/SmartJunction';
import EmergencyDashboard from '../pages/emergency/EmergencyDashboard';
import GreenCorridor from '../pages/emergency/GreenCorridor';
import EmergencyHistory from '../pages/emergency/EmergencyHistory';
import AccidentDetection from '../pages/accidents/AccidentDetection';
import IncidentManagement from '../pages/accidents/IncidentManagement';
import IncidentDetails from '../pages/accidents/IncidentDetails';
import SimulationDashboard from '../pages/simulation/SimulationDashboard';
import ScenarioBuilder from '../pages/simulation/ScenarioBuilder';
import SimulationResults from '../pages/simulation/SimulationResults';
import Reports from '../pages/reports/Reports';
import PerformanceReports from '../pages/reports/PerformanceReports';
import ExportReports from '../pages/reports/ExportReports';
import Profile from '../pages/settings/Profile';
import UserManagement from '../pages/settings/UserManagement';
import SystemSettings from '../pages/settings/SystemSettings';
import Notifications from '../pages/notifications/Notifications';
import AuditLogs from '../pages/settings/AuditLogs';
import CameraManagement from '../pages/traffic/CameraManagement';
import JunctionManagement from '../pages/traffic/JunctionManagement';
import RoadClosureManagement from '../pages/traffic/RoadClosureManagement';
import RouteOptimization from '../pages/traffic/RouteOptimization';



export const router=createBrowserRouter([
 {path:'/',element:<LandingPage/>},
  {path:'/junction-demo',element:<SmartJunction/>},
 {path:'/login',element:<Login/>},{path:'/register',element:<Register/>},
 {path:'/forgot-password',element:<ForgotPassword/>},{path:'/reset-password',element:<ResetPassword/>},
 {element:<ProtectedRoute/>,children:[{element:<AppLayout/>,children:[
  {path:'/dashboard',element:<Dashboard/>},
  {path:'/traffic/live',element:<LiveTraffic/>},{path:'/traffic/video-analytics',element:<VideoAnalytics/>},{path:'/traffic/analytics',element:<TrafficAnalytics/>},
  {path:'/traffic/prediction',element:<CongestionPrediction/>},{path:'/traffic/junctions',element:<JunctionMonitoring/>},
  {path:'/traffic/detection',element:<VehicleDetection/>},
  {path:'/signals',element:<AdaptiveControl/>},{path:'/signals/adaptive',element:<AdaptiveControl/>},{path:'/signals/simulation',element:<SignalSimulation/>},{path:'/signals/smart-junction',element:<SmartJunction/>},
  {path:'/emergency',element:<EmergencyDashboard/>},{path:'/emergency/corridor',element:<GreenCorridor/>},{path:'/emergency/history',element:<EmergencyHistory/>},
  {path:'/accidents',element:<AccidentDetection/>},{path:'/accidents/incidents',element:<IncidentManagement/>},{path:'/accidents/incidents/:id',element:<IncidentDetails/>},
  {path:'/simulation',element:<SimulationDashboard/>},{path:'/simulation/scenario',element:<ScenarioBuilder/>},{path:'/simulation/results',element:<SimulationResults/>},
  {path:'/analytics',element:<TrafficAnalytics/>},{path:'/reports',element:<Reports/>},{path:'/reports/performance',element:<PerformanceReports/>},{path:'/reports/export',element:<ExportReports/>},
  {path:'/settings/profile',element:<Profile/>},{path:'/settings/users',element:<UserManagement/>},{path:'/settings/system',element:<SystemSettings/>},{path:'/settings/audit',element:<AuditLogs/>},
  {path: '/notifications', element: <Notifications />},
  {path: '/traffic/cameras', element: <CameraManagement />},
  {path: '/traffic/junction-management', element: <JunctionManagement />},
{path: '/traffic/road-closures', element: <RoadClosureManagement />},
{ path: '/traffic/route-optimization', element: <RouteOptimization /> },



 ]}]},
 {path:'*',element:<Navigate to="/dashboard" replace/>}
]);
