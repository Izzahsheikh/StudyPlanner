import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAY_COLORS = [
  'border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10',
  'border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-900/10',
  'border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/10',
  'border-pink-200 dark:border-pink-900/50 bg-pink-50/50 dark:bg-pink-900/10',
  'border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/10',
];
const CARD_COLORS = [
  'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200',
  'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200',
  'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200',
  'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-200',
  'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200',
];

const INIT_FORM = { title: '', subject: '', dayOfWeek: 'Monday', startTime: '', endTime: '' };

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(INIT_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/tasks');
      setClasses(res.data.filter((t) => t.type === 'class'));
    } catch {
      toast.error('Failed to load classes.');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Class name is required';
    if (!form.dayOfWeek) errs.dayOfWeek = 'Day is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const res = await api.post('/tasks', { ...form, type: 'class' });
      setClasses((prev) => [...prev, res.data]);
      setForm(INIT_FORM);
      setShowForm(false);
      toast.success('Class added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add class.');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteClass = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setClasses((prev) => prev.filter((c) => c._id !== id));
      toast.success('Class removed.');
    } catch {
      toast.error('Failed to delete.');
    }
  };

  // Group by day
  const byDay = {};
  DAYS.forEach((d) => {
    byDay[d] = classes.filter((c) => c.dayOfWeek === d).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Weekly Schedule 🎓</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition"
        >
          {showForm ? '✕ Cancel' : '+ Add Class'}
        </button>
      </div>

      {/* Add Class Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-4">Add New Class</h2>
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="label">Class Name *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: '' }); }}
                placeholder="e.g., Data Structures"
                className={`input ${errors.title ? 'border-red-400' : ''}`}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="label">Subject / Room</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g., CS-301 / Room 204"
                className="input"
              />
            </div>

            <div>
              <label className="label">Day of Week *</label>
              <select
                value={form.dayOfWeek}
                onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                className="input"
              >
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Start Time</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="label">End Time</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="input"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition disabled:opacity-60"
              >
                {submitting ? 'Adding...' : 'Add Class'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Weekly Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {DAYS.map((day, i) => (
            <div
              key={day}
              className={`rounded-2xl border-2 ${DAY_COLORS[i]} p-4`}
            >
              <h3 className="font-bold text-gray-700 dark:text-gray-200 text-sm mb-3 border-b border-gray-200 dark:border-gray-600 pb-2">
                {day}
              </h3>

              {byDay[day].length === 0 ? (
                <p className="text-center text-xs text-gray-400 dark:text-gray-500 py-6">No classes</p>
              ) : (
                <ul className="space-y-2">
                  {byDay[day].map((cls) => (
                    <li
                      key={cls._id}
                      className={`rounded-xl p-3 relative group ${CARD_COLORS[i]}`}
                    >
                      <p className="font-semibold text-sm leading-tight">{cls.title}</p>
                      {cls.subject && (
                        <p className="text-xs opacity-70 mt-0.5 truncate">{cls.subject}</p>
                      )}
                      {(cls.startTime || cls.endTime) && (
                        <p className="text-xs font-medium mt-1 opacity-80">
                          {cls.startTime}{cls.endTime && ` – ${cls.endTime}`}
                        </p>
                      )}
                      <button
                        onClick={() => deleteClass(cls._id)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 transition-opacity"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {classes.length === 0 && !loading && (
        <div className="text-center py-8 text-gray-400 dark:text-gray-500">
          <div className="text-4xl mb-2">🎓</div>
          <p className="font-medium">No classes added yet.</p>
          <p className="text-sm mt-1">Click "+ Add Class" to build your weekly schedule.</p>
        </div>
      )}
    </div>
  );
}
