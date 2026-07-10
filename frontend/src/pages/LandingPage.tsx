import { Link } from 'react-router-dom';
import { Heart, Shield, Users, Brain, Stethoscope, ArrowRight, Sparkles, Activity, MapPin } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const features = [
  { icon: Stethoscope, title: 'AI Symptom Checker', desc: 'Instant condition suggestions and guided next steps', color: '#0d9488' },
  { icon: Brain, title: 'Mental Wellness', desc: 'Mood tracking, breathing exercises, and daily check-ins', color: '#8b5cf6' },
  { icon: Users, title: 'Community Health', desc: 'Disease reporting with early warning alerts', color: '#3b82f6' },
  { icon: Heart, title: 'Maternal Care', desc: 'Pregnancy tracking and vaccination schedules', color: '#ec4899' },
  { icon: Activity, title: 'Telemedicine', desc: 'Online consultations with healthcare workers', color: '#0891b2' },
  { icon: MapPin, title: 'Facility Finder', desc: 'Locate nearby clinics and emergency contacts', color: '#f59e0b' },
];

const stats = [
  { value: '13+', label: 'Health Modules' },
  { value: '2', label: 'Languages' },
  { value: '24/7', label: 'AI Support' },
  { value: '100%', label: 'Community Focus' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="hero-glow -top-32 -right-32" />
      <div className="hero-glow -bottom-48 -left-48 opacity-60" />

      <nav className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'var(--sidebar-brand-bg)' }}>
            <Heart className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>HealthConnect</span>
            <span className="block text-xs font-semibold" style={{ color: 'var(--sidebar-text-active)' }}>Rwanda</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link to="/login" className="btn-secondary text-sm hidden sm:inline-flex">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-3xl mx-auto text-center animate-fade-in-up">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8"
            style={{ background: 'var(--bg-accent-soft)', color: 'var(--sidebar-text-active)', border: '1px solid var(--border-accent)' }}
          >
            <Sparkles className="w-4 h-4" /> AI-Powered Community Healthcare
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6" style={{ color: 'var(--text-primary)' }}>
            Healthcare Access for{' '}
            <span className="bg-gradient-to-r from-teal-600 to-cyan-500 bg-clip-text text-transparent">
              Every Community
            </span>
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl mx-auto" style={{ color: 'var(--text-muted)' }}>
            HealthConnect Rwanda connects patients, community health workers, and providers through
            AI tools, telemedicine, and real-time health monitoring.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5">
              Start Your Health Journey <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3.5">Sign In to Dashboard</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mt-16">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center p-4 rounded-2xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-sm)' }}>
              <p className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--sidebar-text-active)' }}>{value}</p>
              <p className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Everything You Need for Better Health
          </h2>
          <p className="mt-3" style={{ color: 'var(--text-muted)' }}>Comprehensive digital health services in one platform</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="feature-card group">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-transform group-hover:scale-110"
                style={{ background: `${color}18`, color }}
              >
                <Icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="gradient-banner text-center py-12 px-6">
          <Shield className="w-10 h-10 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl font-extrabold mb-3">Ready to Transform Community Health?</h2>
          <p className="text-teal-100 mb-6 max-w-lg mx-auto">Join thousands improving healthcare access across Rwanda.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-teal-700 font-bold px-8 py-3 rounded-xl hover:bg-teal-50 transition-colors">
            Create Free Account <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
        <p className="font-medium">HealthConnect Rwanda — Cursor HACKATHON 2026</p>
        <p className="mt-1">Empowering communities through digital health innovation</p>
      </footer>
    </div>
  );
}
