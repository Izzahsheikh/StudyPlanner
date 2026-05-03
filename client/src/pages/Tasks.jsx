import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

const PRIORITY_BADGE = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

const INIT_FORM = { title: '', subject: '', dueDate: '', priority: 'medium', type: 'task' };

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') === 'exam' ? 'exam' : 'task';

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [filter, setFilter] = useState('all'); // all | pending | completed
  const [form, setForm] = useState(INIT_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch {
      toast.error('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const payload = { ...form, type: activeTab };
      const res = await api.post('/tasks', payload);
      setTasks((prev) => [...prev, res.data]);
      setForm(INIT_FORM);
      setShowForm(false);
      toast.success(`${activeTab === 'exam' ? 'Exam' : 'Task'} added!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTask = async (id) => {
    try {
      const res = await api.patch(`/tasks/${id}/toggle`);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
    } catch {
      toast.error('Failed to update task.');
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success('Deleted successfully.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  const visible = tasks
    .filter((t) => t.type === activeTab)
    .filter((t) => {
      if (filter === 'pending') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    });

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Tasks & Exams</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition"
        >
          {showForm ? '✕ Cancel' : '+ Add New'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {['task', 'exam'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition ${
              activeTab === tab
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {tab === 'task' ? '✅ Tasks' : '📝 Exams'}
          </button>
        ))}
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-4">
            Add {activeTab === 'exam' ? 'Exam' : 'Task'}
          </h2>
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: '' }); }}
                placeholder={activeTab === 'exam' ? 'e.g., Midterm Exam – Physics' : 'e.g., Complete assignment'}
                className={`input ${errors.title ? 'border-red-400' : ''}`}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="label">Subject</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g., Mathematics"
                className="input"
              />
            </div>

            <div>
              <label className="label">Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="label">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input"
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition disabled:opacity-60"
              >
                {submitting ? 'Saving...' : `Add ${activeTab === 'exam' ? 'Exam' : 'Task'}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition border ${
              filter === f
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="text-4xl mb-3">{activeTab === 'exam' ? '📝' : '✅'}</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No {activeTab}s found.</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
            Click "+ Add New" to create your first {activeTab}.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((task) => (
            <li
              key={task._id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-start gap-3 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task._id)}
                className="mt-1 w-4 h-4 accent-blue-600 cursor-pointer flex-shrink-0"
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-gray-800 dark:text-gray-100 ${task.completed ? 'line-through opacity-50' : ''}`}>
                  {task.title}
                </p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {task.subject && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">📚 {task.subject}</span>
                  )}
                  {task.dueDate && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">📅 {formatDate(task.dueDate)}</span>
                  )}
                </div>
              </div>

              {/* Priority badge */}
              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize flex-shrink-0 ${PRIORITY_BADGE[task.priority]}`}>
                {task.priority}
              </span>

              {/* Delete */}
              <button
                onClick={() => deleteTask(task._id)}
                className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition flex-shrink-0"
                title="Delete"
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
