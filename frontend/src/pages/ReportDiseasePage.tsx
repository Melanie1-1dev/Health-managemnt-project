import { useEffect, useState } from 'react';
import { AlertTriangle, Shield, MapPin } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { DiseaseReport } from '../types';

export default function ReportDiseasePage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<DiseaseReport[]>([]);
  const [alerts, setAlerts] = useState<Array<{ district: string; count: number; level: string; message: string }>>([]);
  const [form, setForm] = useState({ symptoms: '', location: '', district: user?.district || '', description: '', severity: 'medium' });
  const [submitted, setSubmitted] = useState(false);

  const load = () => {
    api.get('/reports').then((r) => setReports(r.data)).catch(() => {});
    api.get('/reports/alerts').then((r) => setAlerts(r.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/reports', form);
    setForm({ symptoms: '', location: '', district: user?.district || '', description: '', severity: 'medium' });
    setSubmitted(true);
    load();
    setTimeout(() => setSubmitted(false), 3000);
  };

  const isStaff = user?.role !== 'PATIENT';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-7 h-7 text-orange-500" /> Disease Reporting
        </h1>
        <p className="text-slate-600 mt-1">Report symptoms or disease outbreaks for community early warning.</p>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a) => (
            <div key={a.district} className={`card flex items-center gap-3 ${a.level === 'critical' ? 'border-red-300 bg-red-50' : 'border-orange-200 bg-orange-50'}`}>
              <Shield className={`w-6 h-6 ${a.level === 'critical' ? 'text-red-600' : 'text-orange-600'}`} />
              <div>
                <p className="font-medium text-sm">{a.message}</p>
                <p className="text-xs text-slate-500">{a.count} reports • Level: {a.level}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isStaff && (
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold">Report Symptoms</h2>
          {submitted && <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl text-sm">Report submitted successfully. Health authorities have been notified.</div>}
          <div>
            <label className="block text-sm font-medium mb-1">Symptoms *</label>
            <textarea className="input" rows={3} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} required placeholder="Describe symptoms observed..." />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Location *</label>
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required placeholder="Sector, cell..." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">District *</label>
              <select className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} required>
                {['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare', 'Rusizi', 'Bugesera', 'Burera'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Severity</label>
            <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Additional Details</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full">Submit Report</button>
        </form>
      )}

      <div className="card">
        <h2 className="font-semibold mb-4">{isStaff ? 'All Reports' : 'My Reports'}</h2>
        <div className="space-y-3">
          {reports.length === 0 ? (
            <p className="text-slate-500 text-sm">No reports yet</p>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">{r.symptoms}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" /> {r.location}, {r.district}
                    </p>
                    {isStaff && r.user && (
                      <p className="text-xs text-slate-400 mt-1">Reported by: {r.user.firstName} {r.user.lastName}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`badge ${r.status === 'RESOLVED' ? 'badge-success' : r.status === 'ESCALATED' ? 'badge-danger' : 'badge-warning'}`}>{r.status}</span>
                    <span className="text-[10px] text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                {isStaff && r.status === 'PENDING' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => api.patch(`/reports/${r.id}/status`, { status: 'REVIEWED' }).then(load)} className="btn-secondary text-xs py-1">Review</button>
                    <button onClick={() => api.patch(`/reports/${r.id}/status`, { status: 'ESCALATED' }).then(load)} className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-lg">Escalate</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
