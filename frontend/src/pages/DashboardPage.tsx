import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Pill, Stethoscope, AlertTriangle, Heart, TrendingUp, Users, Activity, LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import type { Appointment, Notification } from '../types';

const actionColors = [
  { bg: '#dbeafe', color: '#2563eb' },
  { bg: '#ccfbf1', color: '#0d9488' },
  { bg: '#ede9fe', color: '#7c3aed' },
  { bg: '#dcfce7', color: '#16a34a' },
  { bg: '#ffedd5', color: '#ea580c' },
  { bg: '#e0e7ff', color: '#4f46e5' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [communityStats, setCommunityStats] = useState<Record<string, number>>({});

  useEffect(() => {
    api.get('/appointments').then((r) => setAppointments(r.data.slice(0, 3))).catch(() => {});
    api.get('/notifications').then((r) => setNotifications(r.data.slice(0, 5))).catch(() => {});
    api.get('/analytics/community').then((r) => setCommunityStats(r.data.stats)).catch(() => {});
  }, []);

  const isStaff = user?.role !== 'PATIENT';

  const quickActions = [
    { to: '/symptom-checker', icon: Stethoscope, label: 'Check Symptoms' },
    { to: '/health-chat', icon: Heart, label: 'Health Chat' },
    { to: '/appointments', icon: Calendar, label: 'Book Appointment' },
    { to: '/medications', icon: Pill, label: 'Medications' },
    { to: '/report-disease', icon: AlertTriangle, label: 'Report Disease' },
    { to: '/facilities', icon: Activity, label: 'Find Facility' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">
      <div className="card-glass card !p-6 lg:!p-8" style={{ borderColor: 'var(--border-accent)' }}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--sidebar-brand-bg)' }}
          >
            <LayoutDashboard className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {greeting}, {user?.firstName}! 👋
            </h1>
            <p className="mt-1" style={{ color: 'var(--text-muted)' }}>
              {isStaff
                ? 'Manage community health services and monitor trends.'
                : 'Your health dashboard — stay informed and take action.'}
            </p>
          </div>
        </div>
      </div>

      {!isStaff && (
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map(({ to, icon: Icon, label }, i) => (
              <Link key={to} to={to} className="action-tile">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto"
                  style={{ background: actionColors[i].bg, color: actionColors[i].color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="action-tile-label">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isStaff && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Patients', value: communityStats.totalPatients || 0, icon: Users, accent: '#3b82f6' },
            { label: 'Appointments Done', value: communityStats.completedAppointments || 0, icon: Calendar, accent: '#0d9488' },
            { label: 'Reports Resolved', value: communityStats.resolvedReports || 0, icon: AlertTriangle, accent: '#f59e0b' },
            { label: 'Vaccinations', value: communityStats.vaccinationsCompleted || 0, icon: TrendingUp, accent: '#22c55e' },
          ].map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="stat-label">{label}</p>
                  <p className="stat-value mt-1">{value}</p>
                </div>
                <Icon className="w-9 h-9 opacity-30" style={{ color: accent }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Upcoming Appointments</h2>
            <Link to="/appointments" className="text-sm font-semibold hover:underline" style={{ color: 'var(--sidebar-text-active)' }}>View all</Link>
          </div>
          {appointments.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>No upcoming appointments</p>
          ) : (
            <div className="space-y-2">
              {appointments.map((apt) => (
                <div key={apt.id} className="list-item">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--bg-accent-soft)' }}>
                    <Calendar className="w-5 h-5" style={{ color: 'var(--sidebar-text-active)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{apt.reason}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {new Date(apt.date).toLocaleDateString()} at {apt.time}
                    </p>
                  </div>
                  <span className={`badge ${apt.status === 'CONFIRMED' ? 'badge-success' : 'badge-warning'}`}>{apt.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Recent Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>No notifications</p>
          ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl ${n.read ? 'list-item' : 'list-item-unread'}`}>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{n.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isStaff && (
        <Link to="/analytics" className="gradient-banner">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Analytics Dashboard</h3>
              <p className="text-teal-100 text-sm mt-1">View health trends, reports, and community statistics</p>
            </div>
            <TrendingUp className="w-9 h-9 opacity-80" />
          </div>
        </Link>
      )}
    </div>
  );
}
