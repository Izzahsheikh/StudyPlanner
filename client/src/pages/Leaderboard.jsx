import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500',
  'bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-green-500',
];

const RANK_BADGES = {
  1: { icon: '🥇', className: 'text-yellow-500' },
  2: { icon: '🥈', className: 'text-gray-400' },
  3: { icon: '🥉', className: 'text-amber-600' },
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/leaderboard');
        setUsers(res.data);
      } catch {
        toast.error('Failed to load leaderboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const currentUserId = user?.id || user?._id;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const currentUserRank = users.findIndex((u) => u._id === currentUserId) + 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Leaderboard 🏆</h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">This week's study hours</span>
      </div>

      {/* Your rank card */}
      {currentUserRank > 0 && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 text-white">
          <p className="text-blue-100 text-sm mb-1">Your Rank</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full ${AVATAR_COLORS[0]} flex items-center justify-center text-white font-bold text-xl border-2 border-white/30`}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-lg">{user?.name}</p>
                <p className="text-blue-100 text-sm">#{currentUserRank} place</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">{(users[currentUserRank - 1]?.studyHoursThisWeek || 0).toFixed(1)}</p>
              <p className="text-blue-100 text-sm">hours this week</p>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard list */}
      {users.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="text-5xl mb-3">🏆</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No study sessions recorded yet.</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Complete a focus session to appear on the board!</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
            <div className="grid grid-cols-12 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              <span className="col-span-1">Rank</span>
              <span className="col-span-8">Student</span>
              <span className="col-span-3 text-right">Hours</span>
            </div>
          </div>

          <ul>
            {users.map((u, i) => {
              const rank = i + 1;
              const isMe = u._id === currentUserId;
              const badge = RANK_BADGES[rank];
              const avatarColor = AVATAR_COLORS[i % AVATAR_COLORS.length];

              return (
                <li
                  key={u._id}
                  className={`px-5 py-4 border-b border-gray-50 dark:border-gray-700/50 last:border-0 transition-colors ${
                    isMe
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/30'
                  }`}
                >
                  <div className="grid grid-cols-12 items-center">
                    {/* Rank */}
                    <div className="col-span-1">
                      {badge ? (
                        <span className={`text-xl ${badge.className}`}>{badge.icon}</span>
                      ) : (
                        <span className="text-sm font-bold text-gray-400 dark:text-gray-500">#{rank}</span>
                      )}
                    </div>

                    {/* User */}
                    <div className="col-span-8 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className={`font-semibold text-gray-800 dark:text-gray-100 text-sm ${isMe ? 'text-blue-700 dark:text-blue-400' : ''}`}>
                          {u.name} {isMe && <span className="text-xs font-normal bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded ml-1">You</span>}
                        </p>
                      </div>
                    </div>

                    {/* Hours */}
                    <div className="col-span-3 text-right">
                      <span className={`font-bold text-lg ${isMe ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'}`}>
                        {(u.studyHoursThisWeek || 0).toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">h</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="text-center text-xs text-gray-400 dark:text-gray-500">
        Study hours reset every week. Complete focus sessions to climb the rankings! ⚡
      </p>
    </div>
  );
}
