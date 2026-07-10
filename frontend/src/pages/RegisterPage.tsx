import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: '', password: '', firstName: '', lastName: '', phone: '', district: '', role: 'PATIENT', language: 'en',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Registration failed');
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
          <h2 className="text-3xl font-extrabold leading-tight mb-4">Join HealthConnect Rwanda</h2>
          <p className="text-teal-100 text-lg leading-relaxed">
            Register as a patient, community health worker, or healthcare provider to access digital health services.
          </p>
        </div>
      </div>

      <div className="auth-form-panel relative">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-lg animate-fade-in-up">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>Create Account</h1>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Start your health journey today</p>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4">
            {error && <div className="alert-error">{error}</div>}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">First Name</label>
                <input name="firstName" className="input" value={form.firstName} onChange={handleChange} required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Last Name</label>
                <input name="lastName" className="input" value={form.lastName} onChange={handleChange} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Email</label>
              <input name="email" type="email" className="input" value={form.email} onChange={handleChange} required />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Password</label>
              <input name="password" type="password" className="input" value={form.password} onChange={handleChange} required minLength={6} placeholder="Min. 6 characters" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Phone</label>
                <input name="phone" className="input" value={form.phone} onChange={handleChange} placeholder="+250..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">District</label>
                <select name="district" className="input" value={form.district} onChange={handleChange}>
                  <option value="">Select district</option>
                  {['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare', 'Rusizi', 'Bugesera', 'Burera'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Role</label>
                <select name="role" className="input" value={form.role} onChange={handleChange}>
                  <option value="PATIENT">Patient</option>
                  <option value="CHW">Community Health Worker</option>
                  <option value="PROVIDER">Healthcare Provider</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Language</label>
                <select name="language" className="input" value={form.language} onChange={handleChange}>
                  <option value="en">English</option>
                  <option value="rw">Kinyarwanda</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Creating account...' : <>Create Account <ArrowRight className="w-4 h-4" /></>}
            </button>

            <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}>Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
