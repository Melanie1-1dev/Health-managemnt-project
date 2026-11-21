import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, EyeOff, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { error?: string } }; request?: unknown };
      if (!error.response) {
        setError('Cannot reach the HealthConnect server. Make sure the backend is running, then try again.');
      } else if (error.response.status === 401) {
        setError('Invalid email or password. If registration failed, this account may not have been created.');
      } else {
        setError(error.response.data?.error || 'The server could not sign you in. Check that the database is set up and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-brand-panel">
        <div className="relative z-10 text-white max-w-md">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mb-8">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold leading-tight mb-4">
            Your Health, Our Priority
          </h2>
          <p className="text-teal-100 text-lg leading-relaxed mb-8">
            Access AI-powered symptom checking, telemedicine, medication reminders, and community health services — all in one place.
          </p>
          <div className="space-y-3">
            {['AI Symptom Checker', 'Bilingual Health Chat', 'Appointment Booking'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-teal-50">
                <Shield className="w-4 h-4 text-teal-200 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-form-panel relative">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg lg:hidden" style={{ background: 'var(--sidebar-brand-bg)' }}>
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>Welcome Back</h1>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Sign in to HealthConnect Rwanda</p>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-5">
            {error && <div className="alert-error">{error}</div>}

            <div>
              <label className="block text-sm font-semibold mb-1.5">Email</label>
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} className="input pr-11" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost p-1" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-right mt-2">
                <Link to="/forgot-password" className="text-sm font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}>Forgot password?</Link>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? 'Signing in...' : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>

            <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}>Register</Link>
            </p>

            <div className="border-t pt-4 space-y-1.5 text-xs" style={{ borderColor: 'var(--border-default)', color: 'var(--text-subtle)' }}>
              <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>Demo accounts (password: password123):</p>
              <p>Patient: patient@healthconnect.rw</p>
              <p>Provider: dr.kagame@healthconnect.rw</p>
              <p>Admin: admin@healthconnect.rw</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
