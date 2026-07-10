import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Stethoscope, MessageCircle, Calendar, Pill,
  Baby, Brain, Video, AlertTriangle, BarChart3, MapPin, BookOpen,
  LogOut, Menu, X, Bell, Heart,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import api from '../lib/api';

const patientNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/symptom-checker', icon: Stethoscope, label: 'Symptom Checker' },
  { to: '/health-chat', icon: MessageCircle, label: 'Health Chat' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/medications', icon: Pill, label: 'Medications' },
  { to: '/maternal', icon: Baby, label: 'Maternal & Child' },
  { to: '/mental-health', icon: Brain, label: 'Mental Health' },
  { to: '/telemedicine', icon: Video, label: 'Telemedicine' },
  { to: '/report-disease', icon: AlertTriangle, label: 'Report Disease' },
  { to: '/facilities', icon: MapPin, label: 'Find Facilities' },
  { to: '/health-tips', icon: BookOpen, label: 'Health Tips' },
];

const staffNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/telemedicine', icon: Video, label: 'Telemedicine' },
  { to: '/report-disease', icon: AlertTriangle, label: 'Disease Reports' },
  { to: '/facilities', icon: MapPin, label: 'Facilities' },
  { to: '/health-tips', icon: BookOpen, label: 'Health Tips' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = user?.role === 'PATIENT' ? patientNav : staffNav;

  useEffect(() => {
    api.get('/notifications/unread-count').then((res) => setUnreadCount(res.data.count)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[17.5rem] flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--sidebar-border)',
        }}
      >
        <div className="p-5 border-b" style={{ borderColor: 'var(--sidebar-border)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: 'var(--sidebar-brand-bg)' }}
            >
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-base leading-tight" style={{ color: 'var(--text-primary)' }}>
                HealthConnect
              </h1>
              <p className="text-xs font-medium" style={{ color: 'var(--sidebar-text-active)' }}>Rwanda</p>
            </div>
            <button className="lg:hidden btn-ghost p-1.5" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive ? 'sidebar-link-active' : 'sidebar-link'
                }`
              }
            >
              <Icon className="w-[1.125rem] h-[1.125rem] shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
          <div className="flex items-center gap-3 px-1 mb-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: 'var(--sidebar-brand-bg)' }}
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{user?.role?.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3.5 py-2 rounded-xl text-sm font-medium transition-colors sidebar-link"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 px-4 lg:px-8 py-3.5 flex items-center gap-4 backdrop-blur-xl"
          style={{
            background: 'var(--header-bg)',
            borderBottom: '1px solid var(--header-border)',
          }}
        >
          <button className="lg:hidden btn-ghost p-2" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <div className="relative p-2 rounded-xl cursor-pointer transition-colors hover:bg-[var(--bg-muted)]">
              <Bell className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[var(--bg-surface)]">
                  {unreadCount}
                </span>
              )}
            </div>
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'var(--bg-accent-soft)', color: 'var(--sidebar-text-active)' }}
            >
              <MapPin className="w-3 h-3" />
              {user?.district || 'Rwanda'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto animate-fade-in-up">{children}</main>
      </div>

      <style>{`
        .sidebar-link {
          color: var(--sidebar-text);
        }
        .sidebar-link:hover {
          background: var(--sidebar-item-hover);
          color: var(--text-primary);
        }
        .sidebar-link-active {
          background: var(--sidebar-item-active);
          color: var(--sidebar-text-active);
          box-shadow: var(--shadow-xs);
        }
      `}</style>
    </div>
  );
}
