import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../api/axios';
import Footer from '../components/Footer';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [copied, setCopied] = useState(false);

  const validate = () => {
    if (!email.trim()) return 'Email is required';
    if (!emailRegex.test(email)) return 'Enter a valid email address';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setEmailError(err); return; }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
        toast.success('Reset token generated! Copy it below.');
      } else {
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToken = () => {
    navigator.clipboard.writeText(resetToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🔐</div>
            <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">StudyPlanner</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Reset your password</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Forgot Password</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Enter your email and we'll generate a reset token (demo mode — token is displayed directly).
            </p>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                  placeholder="you@example.com"
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                    emailError ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition disabled:opacity-60"
              >
                {loading ? 'Generating token...' : 'Generate Reset Token'}
              </button>
            </form>

            {/* Token display (demo) */}
            {resetToken && (
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">
                  ✅ Reset token (valid for 15 minutes):
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs bg-white dark:bg-gray-900 border border-green-200 dark:border-green-700 rounded px-3 py-2 text-green-800 dark:text-green-300 break-all font-mono">
                    {resetToken}
                  </code>
                  <button
                    onClick={copyToken}
                    className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition flex-shrink-0"
                  >
                    {copied ? '✓' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  Copy this token and use it on the{' '}
                  <Link to="/reset-password" className="underline font-medium">Reset Password</Link>{' '}
                  page.
                </p>
              </div>
            )}

            <div className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
              Remember your password?{' '}
              <Link to="/login" className="text-blue-500 hover:underline font-medium">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
