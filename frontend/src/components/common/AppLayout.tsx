import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
export default function AppLayout(){const location=useLocation();return <div className="app-shell"><Sidebar/><div className="main-shell"><Navbar/><main className="main-content" key={location.pathname}><Outlet/></main><Footer/></div></div>}
