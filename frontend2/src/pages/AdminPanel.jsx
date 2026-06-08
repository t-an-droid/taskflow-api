import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/api';
import './AdminPanel.css';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([adminService.getStats(), adminService.getUsers()])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data.data);
        setUsers(usersRes.data.data.users);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (id, role) => {
    try {
      await adminService.updateRole(id, role);
      setUsers(users.map((u) => u._id === id ? { ...u, role } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try {
      await adminService.deactivate(id);
      setUsers(users.map((u) => u._id === id ? { ...u, isActive: false } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate user');
    }
  };

  if (loading) return <div className="admin-loading mono">loading...</div>;

  return (
    <div className="admin">
      <header className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="mono accent">TASKFLOW</span>
          <span className="tag">admin</span>
        </div>
        <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => navigate('/dashboard')}>
          back to dashboard
        </button>
      </header>

      <main className="admin-main">
        {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-value mono">{stats.totalUsers}</span>
              <span className="stat-label">total users</span>
            </div>
            <div className="stat-card">
              <span className="stat-value mono">{stats.totalTasks}</span>
              <span className="stat-label">total tasks</span>
            </div>
            <div className="stat-card">
              <span className="stat-value mono accent">{stats.tasksByStatus?.done || 0}</span>
              <span className="stat-label">completed</span>
            </div>
            <div className="stat-card">
              <span className="stat-value mono" style={{ color: 'var(--info)' }}>
                {stats.tasksByStatus?.in_progress || 0}
              </span>
              <span className="stat-label">in progress</span>
            </div>
          </div>
        )}

        <h2 className="section-title mono">users</h2>
        <div className="user-table">
          <div className="user-table-header">
            <span>name / email</span>
            <span>role</span>
            <span>status</span>
            <span>joined</span>
            <span></span>
          </div>
          {users.map((u) => (
            <div key={u._id} className="user-row">
              <div>
                <div style={{ fontSize: 14 }}>{u.name}</div>
                <div className="mono text-muted" style={{ fontSize: 11 }}>{u.email}</div>
              </div>
              <select
                className="form-input role-select"
                value={u.role}
                onChange={(e) => handleRoleChange(u._id, e.target.value)}
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
              <span>
                <span className={`badge ${u.isActive ? 'badge-done' : 'badge-todo'}`}>
                  {u.isActive ? 'active' : 'inactive'}
                </span>
              </span>
              <span className="mono text-muted" style={{ fontSize: 11 }}>
                {new Date(u.createdAt).toLocaleDateString()}
              </span>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {u.isActive && (
                  <button
                    className="btn btn-danger"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => handleDeactivate(u._id)}
                  >
                    deactivate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
