import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import api from '../lib/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!token) return setError('This reset link is missing its token. Request a new link.');
    if (password !== confirmPassword) return setError('The passwords do not match.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setSuccess(data.message);
      window.setTimeout(() => navigate('/login'), 1600);
    } catch (err: unknown) {
      const responseError = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(responseError || 'Could not reset your password. Please request a new link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-brand-panel">
        <div className="relative z-10 text-white max-w-md">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mb-8"><Heart className="w-8 h-8" /></div>
          <h2 className="text-3xl font-extrabold leading-tight mb-4">Choose a new password</h2>
          <p className="text-teal-100 text-lg leading-relaxed">Use at least eight characters, then sign in with your updated password.</p>
        </div>
      </div>
      <div className="auth-form-panel relative">
        <div className="absolute top-4 right-4"><ThemeToggle /></div>
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>Set a new password</h1>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Your reset link is valid for 30 minutes</p>
          </div>
          <form onSubmit={handleSubmit} className="card space-y-5">
            {error && <div className="alert-error">{error}</div>}
            {success && <div className="alert-success">{success} Redirecting to sign in...</div>}
            <div>
              <label className="block text-sm font-semibold mb-1.5" htmlFor="new-password">New password</label>
              <input id="new-password" type="password" autoComplete="new-password" className="input" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required placeholder="At least 8 characters" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" htmlFor="confirm-password">Confirm new password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" className="input" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required placeholder="Enter it again" />
            </div>
            <button type="submit" disabled={loading || Boolean(success)} className="btn-primary w-full py-3">{loading ? 'Updating password...' : 'Update password'}</button>
            <p className="text-center"><Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}><ArrowLeft className="w-4 h-4" />Back to sign in</Link></p>
          </form>
        </div>
      </div>
    </div>
  );
}
