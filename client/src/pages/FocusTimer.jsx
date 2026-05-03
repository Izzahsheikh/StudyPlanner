import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const MODES = {
  pomodoro: { label: 'Pomodoro', work: 25, break: 5, icon: '🍅' },
  marathon: { label: 'Marathon', work: 90, break: 20, icon: '🏃' },
  custom: { label: 'Custom', work: 30, break: 10, icon: '⚙️' },
};

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = 880;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 1.5);
  } catch {
    // Browser may block AudioContext without user interaction
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function FocusTimer() {
  const { setUser } = useAuth();
  const [mode, setMode] = useState('pomodoro');
  const [customDuration, setCustomDuration] = useState(30);
  const [isBreak, setIsBreak] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(MODES.pomodoro.work * 60);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef(null);
  const workDurationRef = useRef(MODES.pomodoro.work);

  const getWorkDuration = useCallback(() => {
    if (mode === 'custom') return customDuration;
    return MODES[mode].work;
  }, [mode, customDuration]);

  const getBreakDuration = () => {
    if (mode === 'custom') return 10;
    return MODES[mode].break;
  };

  // Reset timer when mode or customDuration changes
  useEffect(() => {
    stopTimer();
    setIsBreak(false);
    setSessionComplete(false);
    const dur = getWorkDuration();
    workDurationRef.current = dur;
    setTimeLeft(dur * 60);
  }, [mode, customDuration]);

  // Load sessions
  useEffect(() => {
    api.get('/focus').then((res) => setSessions(res.data)).catch(() => {});
  }, []);

  const stopTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
  };

  const startTimer = () => {
    setIsRunning(true);
    setSessionComplete(false);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setIsRunning(false);
          handleSessionEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => stopTimer();

  const resetTimer = () => {
    stopTimer();
    setIsBreak(false);
    setSessionComplete(false);
    setTimeLeft(getWorkDuration() * 60);
  };

  const handleSessionEnd = () => {
    playBeep();
    setSessionComplete(true);

    if (!isBreak) {
      // Work session done → save and switch to break
      const dur = workDurationRef.current;
      saveSession(dur);
      toast.success(`Work session complete! Take a ${getBreakDuration()} minute break. 🎉`);
    } else {
      toast.success('Break over! Ready for another session? 💪');
      setIsBreak(false);
      setTimeLeft(getWorkDuration() * 60);
    }
  };

  const saveSession = async (dur) => {
    setSaving(true);
    try {
      const res = await api.post('/focus', { duration: dur, method: mode });
      setSessions((prev) => [res.data, ...prev]);
      // Update user's study hours in context
      const userRes = await api.get('/auth/me');
      setUser(userRes.data);
    } catch {
      // Saving may fail silently
    } finally {
      setSaving(false);
    }
  };

  const startBreak = () => {
    setIsBreak(true);
    setSessionComplete(false);
    setTimeLeft(getBreakDuration() * 60);
    startTimer();
  };

  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  // Progress percentage
  const totalSeconds = (isBreak ? getBreakDuration() : getWorkDuration()) * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Focus Timer ⏱️</h1>

      {/* Mode Selector */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(MODES).map(([key, val]) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            disabled={isRunning}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition border ${
              mode === key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-400 disabled:opacity-40'
            }`}
          >
            {val.icon} {val.label}
            {key !== 'custom' && (
              <span className="text-xs opacity-70">({val.work}m/{val.break}m)</span>
            )}
          </button>
        ))}
      </div>

      {/* Custom duration */}
      {mode === 'custom' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-shrink-0">
            Work duration (minutes):
          </label>
          <input
            type="number"
            min="1"
            max="180"
            value={customDuration}
            onChange={(e) => setCustomDuration(Math.max(1, parseInt(e.target.value) || 1))}
            disabled={isRunning}
            className="input w-24 disabled:opacity-50"
          />
        </div>
      )}

      {/* Timer Display */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 flex flex-col items-center">
        {/* Phase label */}
        <div className={`text-sm font-semibold mb-4 px-3 py-1 rounded-full ${
          isBreak
            ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
        }`}>
          {isBreak ? '☕ Break Time' : '💪 Work Session'}
        </div>

        {/* Circular progress */}
        <div className="relative w-52 h-52 flex items-center justify-center mb-6">
          <svg className="absolute inset-0 -rotate-90" width="208" height="208">
            <circle cx="104" cy="104" r="90" fill="none" stroke="currentColor"
              className="text-gray-100 dark:text-gray-700" strokeWidth="12" />
            <circle
              cx="104" cy="104" r="90" fill="none"
              stroke={isBreak ? '#22c55e' : '#3B82F6'}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (progress / 100) * circumference}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="text-center z-10">
            <div className="text-5xl font-bold font-mono text-gray-800 dark:text-white tracking-tight">
              {formatTime(timeLeft)}
            </div>
            {saving && <p className="text-xs text-blue-400 mt-1">Saving...</p>}
          </div>
        </div>

        {/* Session complete message */}
        {sessionComplete && !isBreak && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
            <p className="text-green-700 dark:text-green-400 font-semibold text-sm">🎉 Session Complete!</p>
            <button
              onClick={startBreak}
              className="mt-2 px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-medium transition"
            >
              Start {getBreakDuration()}m Break
            </button>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-3">
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-md hover:shadow-lg"
            >
              ▶ Start
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl text-sm transition"
            >
              ⏸ Pause
            </button>
          )}
          <button
            onClick={resetTimer}
            className="px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-sm transition"
          >
            ↺ Reset
          </button>
        </div>

        {/* Mode info */}
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
          {MODES[mode].label} • {getWorkDuration()}min work / {getBreakDuration()}min break
        </p>
      </div>

      {/* Session History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800 dark:text-white">Session History</h2>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total: <span className="font-bold text-blue-600">{totalHours}h</span>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">⏱️</div>
            <p className="text-gray-400 dark:text-gray-500 text-sm">Complete a session to see your history.</p>
          </div>
        ) : (
          <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {sessions.map((s) => (
              <li key={s._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <div className="flex items-center gap-2">
                  <span>{MODES[s.method]?.icon || '⏱️'}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200 capitalize">{s.method}</p>
                    <p className="text-xs text-gray-400">{new Date(s.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{s.duration} min</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
