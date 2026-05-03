import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../api/axios';
import Footer from '../components/Footer';

export default function ResetPassword() {
  const [form, setForm] = useState({ token: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.token.trim()) errs.token = 'Reset token is required';
    if (!form.newPassword) errs.newPassword = 'New password is required';
    else if (form.newPassword.length < 6) errs.newPassword = 'Password must be at least 6 characters';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token: form.token,
        newPassword: form.newPassword,
      });
      toast.success('Password reset successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'token', label: 'Reset Token', type: 'text', placeholder: 'Paste your reset token here' },
    { name: 'newPassword', label: 'New Password', type: 'password', placeholder: '•••••••• (min 6 chars)' },
    { name: 'confirmPassword', label: 'Confirm New Password', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🔑</div>
            <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">StudyPlanner</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Set a new password</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Reset Password</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Paste the reset token from the previous step, then set your new password.
            </p>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {fields.map(({ name, label, type, placeholder }) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className={`w-full px-4 py-2.5 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                      errors[name] ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
                </div>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition disabled:opacity-60 mt-2"
              >
                {loading ? 'Resetting password...' : 'Reset Password'}
              </button>
            </form>

            <div className="mt-5 text-center space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <div>
                <Link to="/forgot-password" className="text-blue-500 hover:underline font-medium">
                  Need a new token?
                </Link>
              </div>
              <div>
                <Link to="/login" className="text-blue-500 hover:underline font-medium">
                  Back to Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
