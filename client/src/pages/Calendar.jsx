import { useEffect, useState } from 'react';
import ReactCalendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

function toLocalDateStr(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const PRIORITY_BADGE = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

export default function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/tasks');
        setTasks(res.data);
      } catch {
        toast.error('Failed to load tasks.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Build a Set of date strings that have tasks/exams
  const taskDates = new Set(
    tasks
      .filter((t) => t.dueDate && (t.type === 'task' || t.type === 'exam'))
      .map((t) => toLocalDateStr(t.dueDate))
  );

  const selectedStr = toLocalDateStr(selectedDate);
  const dayTasks = tasks.filter(
    (t) => t.dueDate && (t.type === 'task' || t.type === 'exam') && toLocalDateStr(t.dueDate) === selectedStr
  );

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const ds = toLocalDateStr(date);
      return taskDates.has(ds) ? 'has-tasks' : null;
    }
    return null;
  };

  const formatSelected = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Calendar 📅</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar widget */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="mb-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
            Dates with tasks/exams
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : (
            <ReactCalendar
              onChange={setSelectedDate}
              value={selectedDate}
              tileClassName={tileClassName}
              className="w-full"
            />
          )}
        </div>

        {/* Selected day tasks */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-1 text-sm">
            {formatSelected}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            {dayTasks.length} item{dayTasks.length !== 1 ? 's' : ''} due
          </p>

          {dayTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">🗓️</div>
              <p className="text-gray-400 dark:text-gray-500 font-medium">Nothing due on this day</p>
              <p className="text-gray-300 dark:text-gray-600 text-sm mt-1">Select a highlighted date to see tasks</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {dayTasks.map((task) => (
                <li
                  key={task._id}
                  className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700 flex items-start gap-3"
                >
                  <span className="text-lg flex-shrink-0">{task.type === 'exam' ? '📝' : '✅'}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm text-gray-800 dark:text-gray-100 ${task.completed ? 'line-through opacity-50' : ''}`}>
                      {task.title}
                    </p>
                    {task.subject && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{task.subject}</p>
                    )}
                    <div className="flex gap-2 mt-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${PRIORITY_BADGE[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 capitalize">
                        {task.type}
                      </span>
                      {task.completed && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400">
                          Done ✓
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
        <h2 className="font-bold text-gray-800 dark:text-white mb-4">All Upcoming Due Dates</h2>
        {tasks.filter((t) => t.dueDate && !t.completed && (t.type === 'task' || t.type === 'exam')).length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 text-sm text-center py-4">No pending items with due dates.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold">Title</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold">Type</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold">Due Date</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold">Priority</th>
                </tr>
              </thead>
              <tbody>
                {tasks
                  .filter((t) => t.dueDate && !t.completed && (t.type === 'task' || t.type === 'exam'))
                  .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                  .map((t) => (
                    <tr key={t._id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="py-2 font-medium text-gray-800 dark:text-gray-100">{t.title}</td>
                      <td className="py-2 capitalize text-gray-500 dark:text-gray-400">{t.type}</td>
                      <td className="py-2 text-gray-600 dark:text-gray-300">
                        {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="py-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${PRIORITY_BADGE[t.priority]}`}>
                          {t.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
