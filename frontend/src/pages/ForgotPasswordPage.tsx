import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import api from '../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    setResetUrl('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      setResetUrl(data.resetUrl || '');
    } catch (err: unknown) {
      const responseError = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(responseError || 'Could not start password reset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-brand-panel">
        <div className="relative z-10 text-white max-w-md">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mb-8"><Heart className="w-8 h-8" /></div>
          <h2 className="text-3xl font-extrabold leading-tight mb-4">Get back to your health journey</h2>
          <p className="text-teal-100 text-lg leading-relaxed">Request a secure link to choose a new password for your account.</p>
        </div>
      </div>
      <div className="auth-form-panel relative">
        <div className="absolute top-4 right-4"><ThemeToggle /></div>
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>Reset your password</h1>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Enter the email address on your account</p>
          </div>
          <form onSubmit={handleSubmit} className="card space-y-5">
            {error && <div className="alert-error">{error}</div>}
            {message && <div className="alert-success">{message}</div>}
            <div>
              <label className="block text-sm font-semibold mb-1.5" htmlFor="reset-email">Email</label>
              <input id="reset-email" type="email" autoComplete="email" className="input" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Preparing reset link...' : 'Send reset link'}</button>
            {resetUrl && <div className="alert-warning break-all">
              <p className="font-semibold mb-1">Development reset link</p>
              <a href={resetUrl} className="underline">{resetUrl}</a>
              <p className="mt-2">This link expires in 30 minutes and can only be used once.</p>
            </div>}
            <p className="text-center"><Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}><ArrowLeft className="w-4 h-4" />Back to sign in</Link></p>
          </form>
        </div>
      </div>
    </div>
  );
}
