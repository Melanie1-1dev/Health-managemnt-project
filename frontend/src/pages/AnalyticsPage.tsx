import { useEffect, useState } from 'react';
import { BarChart3, Users, Calendar, AlertTriangle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import api from '../lib/api';
import type { DashboardData } from '../types';

const COLORS = ['#0d9488', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981'];

export default function AnalyticsPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  const { overview, charts, recentAppointments } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-teal-600" /> Analytics Dashboard
        </h1>
        <p className="text-slate-600 mt-1">Real-time health trends, reports, and community statistics.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Users', value: overview.totalUsers, icon: Users, color: 'text-blue-600' },
          { label: 'Appointments', value: overview.totalAppointments, icon: Calendar, color: 'text-teal-600' },
          { label: 'Pending Reports', value: overview.pendingReports, icon: AlertTriangle, color: 'text-orange-600' },
          { label: 'Active Consultations', value: overview.activeConsultations, icon: Activity, color: 'text-purple-600' },
          { label: 'Avg Mood', value: overview.avgMood, icon: BarChart3, color: 'text-green-600' },
          { label: 'Avg Stress', value: overview.avgStress, icon: BarChart3, color: 'text-red-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Appointments by Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={charts.appointmentsByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {charts.appointmentsByStatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Reports by District</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={charts.reportsByDistrict}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#0d9488" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Users by Role</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={charts.usersByRole}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {charts.monthlyAppointments.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-4">Monthly Appointments</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={charts.monthlyAppointments}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Recent Appointments</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-2 font-medium text-slate-600">Patient</th>
                <th className="text-left py-2 font-medium text-slate-600">Reason</th>
                <th className="text-left py-2 font-medium text-slate-600">Date</th>
                <th className="text-left py-2 font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.map((apt) => (
                <tr key={apt.id} className="border-b border-slate-50">
                  <td className="py-2">{apt.patient?.firstName} {apt.patient?.lastName}</td>
                  <td className="py-2">{apt.reason}</td>
                  <td className="py-2">{new Date(apt.date).toLocaleDateString()}</td>
                  <td className="py-2"><span className="badge badge-info">{apt.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
