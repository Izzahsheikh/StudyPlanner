import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-blue-600">📚 StudyPlanner</span>
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap justify-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
            <Link to="/tasks" className="hover:text-blue-600 transition-colors">Tasks</Link>
            <Link to="/calendar" className="hover:text-blue-600 transition-colors">Calendar</Link>
            <Link to="/focus" className="hover:text-blue-600 transition-colors">Focus Timer</Link>
            <Link to="/leaderboard" className="hover:text-blue-600 transition-colors">Leaderboard</Link>
          </nav>

          {/* Info */}
          <div className="flex flex-col items-center md:items-end gap-1 text-xs text-gray-400 dark:text-gray-500">
            <span>Built for CS4032 Web Programming</span>
            <span>© {new Date().getFullYear()} StudyPlanner. All rights reserved.</span>
          </div>
        </div>

        {/* Social links */}
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-center gap-6">
          <a href="mailto:contact@studyplanner.app" className="text-gray-400 hover:text-blue-600 text-xs transition-colors">
            📧 contact@studyplanner.app
          </a>
          <a href="#" className="text-gray-400 hover:text-blue-600 text-xs transition-colors">
            🐦 @StudyPlanner
          </a>
          <a href="#" className="text-gray-400 hover:text-blue-600 text-xs transition-colors">
            💼 LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
