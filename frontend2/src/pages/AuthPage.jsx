import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      const errs = err.response?.data?.errors;
      setError(errs ? errs.map(e => e.msg).join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo mono">TASKFLOW</span>
          <span className="auth-version mono">v1</span>
        </div>
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            login
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">name</label>
              <input
                className="form-input"
                name="name"
                placeholder="your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder={mode === 'register' ? 'min 8 chars, uppercase + number' : '••••••••'}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">role</label>
              <select className="form-input" name="role" value={form.role} onChange={handleChange}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
          )}

          {error && <p className="error-msg">{error}</p>}

          <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'working...' : mode === 'login' ? 'login' : 'create account'}
          </button>
        </form>
      </div>
    </div>
  );
}
