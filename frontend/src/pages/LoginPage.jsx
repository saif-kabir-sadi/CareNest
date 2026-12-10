import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Patient', email: 'patient@carenest.local', pass: 'patient123' },
  { label: 'Doctor', email: 'doctor@carenest.local', pass: 'doctor123' },
  { label: 'Committee', email: 'committee@carenest.local', pass: 'committee123' },
  { label: 'Lab Assistant', email: 'lab@carenest.local', pass: 'lab123' },
  { label: 'Platform Admin', email: 'admin@carenest.local', pass: 'admin123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(getDashboardPathForRole(user.role));
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card cn-card p-4">
            <h3 className="fw-bold mb-1 text-center">Sign In to CareNest</h3>
            <p className="text-muted small text-center mb-4">
              Access your Patient, Doctor, Committee, Lab, or Admin portal
            </p>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="d-grid mb-3">
                <button className="btn btn-primary fw-semibold" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>

            <div className="text-center small mb-3">
              New patient? <Link to="/register">Create a Patient Account</Link>
            </div>

            <div className="border-top pt-3">
              <div className="small fw-semibold text-muted mb-2">Quick Fill Seeded Demo Accounts:</div>
              <div className="d-flex flex-wrap gap-1">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => { setEmail(acc.email); setPassword(acc.pass); }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
