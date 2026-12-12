import { Link } from 'react-router-dom';
export default function ForgotPassword(){return <div className="auth-page"><div className="auth-card"><h1>Password assistance</h1><p>Password reset is handled by the connected identity provider in a deployed environment.</p><Link to="/login">Back to login</Link></div></div>}
