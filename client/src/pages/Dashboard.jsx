import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PRIORITY_COLORS = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

function toDateStr(d) {
  return new Date(d).toISOString().split('T')[0];
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [freshUser, setFreshUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [tasksRes, userRes] = await Promise.all([
          api.get('/tasks'),
          api.get('/auth/me'),
        ]);
        setTasks(tasksRes.data);
        setFreshUser(userRes.data);
      } catch {
        // handled by interceptor
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const todayStr = toDateStr(new Date());
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];

  const nonClassTasks = tasks.filter((t) => t.type !== 'class');
  const pendingCount = nonClassTasks.filter((t) => !t.completed).length;
  const completedCount = nonClassTasks.filter((t) => t.completed).length;
  const studyHours = freshUser?.studyHoursThisWeek ?? user?.studyHoursThisWeek ?? 0;

  const todayTasks = tasks.filter(
    (t) => t.type === 'task' && t.dueDate && toDateStr(t.dueDate) === todayStr
  );
  const upcomingExams = tasks
    .filter((t) => t.type === 'exam' && t.dueDate && new Date(t.dueDate) >= new Date())
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);
  const todayClasses = tasks
    .filter((t) => t.type === 'class' && t.dayOfWeek === dayName)
    .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Good {getGreeting()}, {freshUser?.name || user?.name}! 👋</h1>
        <p className="text-blue-100 mt-1 text-sm">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon="📋" label="Pending Tasks" value={pendingCount} color="bg-orange-50 dark:bg-orange-900/20" />
        <StatCard icon="✅" label="Completed Tasks" value={completedCount} color="bg-green-50 dark:bg-green-900/20" />
        <StatCard
          icon="⏱️"
          label="Study Hours This Week"
          value={studyHours.toFixed(1)}
          color="bg-blue-50 dark:bg-blue-900/20"
        />
      </div>

      {/* Grid: Today's tasks + Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <Section title="Today's Tasks 📋" linkTo="/tasks" linkLabel="View all">
          {todayTasks.length === 0 ? (
            <EmptyState icon="🎉" text="No tasks due today! Enjoy your day." />
          ) : (
            <ul className="space-y-2">
              {todayTasks.map((t) => (
                <li key={t._id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${t.completed ? 'bg-green-500' : 'bg-orange-400'}`} />
                  <span className={`flex-1 text-sm font-medium text-gray-700 dark:text-gray-200 ${t.completed ? 'line-through opacity-60' : ''}`}>
                    {t.title}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[t.priority]}`}>
                    {t.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* Today's Classes */}
        <Section title={`Today's Classes 🎓 (${dayName})`} linkTo="/classes" linkLabel="View all">
          {todayClasses.length === 0 ? (
            <EmptyState icon="📚" text="No classes scheduled today." />
          ) : (
            <ul className="space-y-2">
              {todayClasses.map((c) => (
                <li key={c._id} className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <span className="text-lg">🎓</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{c.title}</p>
                    {c.startTime && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {c.startTime} {c.endTime && `– ${c.endTime}`}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {/* Upcoming Exams */}
      <Section title="Upcoming Exams 📝" linkTo="/tasks?tab=exam" linkLabel="View all">
        {upcomingExams.length === 0 ? (
          <EmptyState icon="🎉" text="No upcoming exams. Keep it up!" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {upcomingExams.map((exam) => (
              <div key={exam._id} className="p-4 rounded-xl border border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10">
                <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm mb-1">{exam.title}</p>
                {exam.subject && <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{exam.subject}</p>}
                {exam.dueDate && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">📅 {formatDate(exam.dueDate)}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function Section({ title, linkTo, linkLabel, children }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-800 dark:text-white">{title}</h2>
        <Link to={linkTo} className="text-xs text-blue-500 hover:text-blue-700 font-medium">{linkLabel} →</Link>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div className="text-center py-8 text-gray-400 dark:text-gray-500">
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-sm">{text}</p>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
