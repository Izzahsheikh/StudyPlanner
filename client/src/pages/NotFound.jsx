import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="text-8xl mb-6">📚</div>
        <h1 className="text-6xl font-bold text-blue-600 dark:text-blue-400 mb-3">404</h1>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
          Looks like this page went on study leave. The content you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/dashboard"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-md hover:shadow-lg"
        >
          Back to Dashboard
        </Link>
      </div>
      <Footer />
    </div>
  );
}
