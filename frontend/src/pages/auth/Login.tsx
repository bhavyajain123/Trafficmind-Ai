
import {useState, type FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useAuthStore} from '../../store/authStore';
import {authService} from '../../services/authService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const user = await authService.login(email.trim(), password);

      setUser(user);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      console.error('Login failed:', err);

      if (typeof err === 'object' && err !== null && 'response' in err) {
        const response = (err as {
          response?: {
            data?: { message?: string };
            status?: number;
          };
        }).response;

        setError(
          response?.data?.message ||
          (response?.status === 401
            ? 'Invalid email or password.'
            : 'Unable to login. Please try again.')
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <img src="/logo.svg" alt="TrafficMind AI" />

        <p className="eyebrow">SECURE OPERATIONS ACCESS</p>
        <h1>Welcome back</h1>
        <p>Sign in to your traffic command center.</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </label>

        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}

        <button
          className="btn btn-primary full"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in to dashboard'}
        </button>
        <p>
  Don't have an account?{" "}
  <Link to="/register">Create account</Link>
</p>

        <Link to="/">Back to overview</Link>
      </form>
    </div>
  );
}
