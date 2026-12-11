import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Sparkles, UserPlus } from 'lucide-react';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'attendee',
    organization: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register(form);
      addToast(`Welcome back, ${user.name}!`, 'Signed In');
      navigate(user.role === 'organizer' ? '/organizer' : user.role === 'admin' ? '/admin' : '/explore');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (email) => {
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password: 'Eventify@2026' });
      addToast(`Signed in as ${user.name} (${user.role})`, 'Demo Session Ready');
      navigate(user.role === 'organizer' ? '/organizer' : user.role === 'admin' ? '/admin' : '/explore');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <div
            style={{
              width: 48,
              height: 48,
              margin: '0 auto 0.75rem',
              borderRadius: 14,
              background: 'var(--grad-accent)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Sparkles size={22} />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>
            {mode === 'login' ? 'Sign In to Eventify' : 'Create Your Eventify Account'}
          </h1>
          <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>
            Access digital QR passes, event creation, and live analytics
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Button
            variant={mode === 'login' ? 'primary' : 'secondary'}
            onClick={() => setMode('login')}
          >
            <KeyRound size={15} /> Sign In
          </Button>
          <Button
            variant={mode === 'register' ? 'primary' : 'secondary'}
            onClick={() => setMode('register')}
          >
            <UserPlus size={15} /> Register
          </Button>
        </div>

        {error && (
          <div className="form-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Karuna Sharma"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Account Role</label>
                  <select
                    className="form-select"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="attendee">Attendee (Book Tickets)</option>
                    <option value="organizer">Organizer (Host &amp; Scan Events)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Organization (Optional)</label>
                  <input
                    className="form-input"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    placeholder="Company or Collective"
                  />
                </div>
              </div>
            </>
          )}

          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        <div
          style={{
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.82rem', color: 'var(--ev-light-lilac)', marginBottom: '0.65rem' }}>
            Quick Demo Accounts (Password: <code>Eventify@2026</code>):
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" onClick={() => quickLogin('attendee@eventify.io')}>
              Demo Attendee
            </Button>
            <Button variant="secondary" size="sm" onClick={() => quickLogin('organizer@eventify.io')}>
              Demo Organizer
            </Button>
            <Button variant="secondary" size="sm" onClick={() => quickLogin('admin@eventify.io')}>
              Demo Admin
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
