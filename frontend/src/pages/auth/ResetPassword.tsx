import { Link } from 'react-router-dom';
export default function ResetPassword(){return <div className="auth-page"><div className="auth-card"><h1>Reset password</h1><p>Open a valid reset link from your identity provider to continue.</p><Link to="/login">Back to login</Link></div></div>}
