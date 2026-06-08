import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskService } from '../services/api';
import TaskModal from '../components/TaskModal';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, task: null });
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      params.page = filters.page;
      const { data } = await taskService.getAll(params);
      setTasks(data.data.tasks);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskService.delete(id);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSaved = () => {
    setModal({ open: false, task: null });
    fetchTasks();
  };

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-brand">
          <span className="mono accent">TASKFLOW</span>
          <span className="tag">{user?.role}</span>
        </div>
        <div className="dash-user">
          <span className="text-muted mono" style={{ fontSize: 12 }}>{user?.email}</span>
          {user?.role === 'admin' && (
            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => navigate('/admin')}>
              admin panel
            </button>
          )}
          <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={handleLogout}>
            logout
          </button>
        </div>
      </header>

      <main className="dash-main">
        <div className="dash-toolbar">
          <div className="dash-filters">
            <select
              className="form-input filter-select"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            >
              <option value="">all status</option>
              <option value="todo">todo</option>
              <option value="in_progress">in progress</option>
              <option value="done">done</option>
            </select>
            <select
              className="form-input filter-select"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
            >
              <option value="">all priority</option>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>
            + new task
          </button>
        </div>

        {error && <p className="error-msg" style={{ marginBottom: 12 }}>{error}</p>}

        {loading ? (
          <div className="dash-empty mono text-muted">loading...</div>
        ) : tasks.length === 0 ? (
          <div className="dash-empty">
            <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 13 }}>no tasks found</span>
          </div>
        ) : (
          <div className="task-table">
            <div className="task-table-header">
              <span>title</span>
              <span>status</span>
              <span>priority</span>
              <span>created</span>
              <span></span>
            </div>
            {tasks.map((task) => (
              <div key={task._id} className="task-row">
                <div className="task-title">
                  <span>{task.title}</span>
                  {task.description && (
                    <span className="task-desc">{task.description}</span>
                  )}
                </div>
                <span>
                  <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                </span>
                <span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </span>
                <span className="mono text-muted" style={{ fontSize: 11 }}>
                  {new Date(task.createdAt).toLocaleDateString()}
                </span>
                <div className="task-actions">
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setModal({ open: true, task })}
                  >
                    edit
                  </button>
                  <button
                    className="btn btn-danger"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => handleDelete(task._id)}
                  >
                    del
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-ghost"
              disabled={filters.page <= 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            >
              prev
            </button>
            <span className="mono text-muted" style={{ fontSize: 12 }}>
              {filters.page} / {pagination.totalPages}
            </span>
            <button
              className="btn btn-ghost"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              next
            </button>
          </div>
        )}
      </main>

      {modal.open && (
        <TaskModal
          task={modal.task}
          onClose={() => setModal({ open: false, task: null })}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
