import { useState } from 'react';
import { taskService } from '../services/api';
import './TaskModal.css';

export default function TaskModal({ task, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const payload = { ...form };
    if (!payload.dueDate) delete payload.dueDate;
    try {
      if (task) {
        await taskService.update(task._id, payload);
      } else {
        await taskService.create(payload);
      }
      onSaved();
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      const errs = err.response?.data?.errors;
      setError(errs ? errs.map(e => e.msg).join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <span className="mono" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {task ? 'edit task' : 'new task'}
          </span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">title</label>
            <input
              className="form-input"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="task title"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">description</label>
            <textarea
              className="form-input"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="optional description"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="modal-row">
            <div className="form-group">
              <label className="form-label">status</label>
              <select className="form-input" name="status" value={form.status} onChange={handleChange}>
                <option value="todo">todo</option>
                <option value="in_progress">in progress</option>
                <option value="done">done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">priority</label>
              <select className="form-input" name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">due date (optional)</label>
            <input
              className="form-input"
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              style={{ colorScheme: 'dark' }}
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'saving...' : task ? 'save changes' : 'create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
