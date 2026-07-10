import { useEffect, useState } from 'react';
import { Calendar, Plus, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Appointment, HealthFacility } from '../types';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [providers, setProviders] = useState<Array<{ id: string; firstName: string; lastName: string }>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: '', time: '09:00', reason: '', providerId: '', facilityId: '' });

  const load = () => api.get('/appointments').then((r) => setAppointments(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (showForm) {
      api.get('/facilities').then((r) => setFacilities(r.data)).catch(() => {});
      api.get('/facilities/providers').then((r) => setProviders(r.data)).catch(() => {});
    }
  }, [showForm]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/appointments', form);
    setShowForm(false);
    setForm({ date: '', time: '09:00', reason: '', providerId: '', facilityId: '' });
    load();
  };

  const handleCancel = async (id: string) => {
    await api.delete(`/appointments/${id}`);
    load();
  };

  const handleStatus = async (id: string, status: string) => {
    await api.patch(`/appointments/${id}/status`, { status });
    load();
  };

  const isStaff = user?.role !== 'PATIENT';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-7 h-7 text-teal-600" /> Appointments
          </h1>
          <p className="text-slate-600 mt-1">Book and manage clinic and hospital appointments.</p>
        </div>
        {!isStaff && (
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Book Appointment
          </button>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleBook} className="card w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Book Appointment</h2>
              <button type="button" onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Time</label>
              <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Facility</label>
              <select className="input" value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })}>
                <option value="">Select facility</option>
                {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Provider</label>
              <select className="input" value={form.providerId} onChange={(e) => setForm({ ...form, providerId: e.target.value })}>
                <option value="">Select provider</option>
                {providers.map((p) => <option key={p.id} value={p.id}>Dr. {p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reason</label>
              <textarea className="input" rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
            </div>
            <button type="submit" className="btn-primary w-full">Confirm Booking</button>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {appointments.length === 0 ? (
          <div className="card text-center py-12 text-slate-500">No appointments yet</div>
        ) : (
          appointments.map((apt) => (
            <div key={apt.id} className="card flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center shrink-0">
                <Calendar className="w-6 h-6 text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{apt.reason}</p>
                <p className="text-sm text-slate-500">
                  {new Date(apt.date).toLocaleDateString()} at {apt.time}
                  {apt.facility && ` • ${apt.facility.name}`}
                  {isStaff && apt.patient && ` • ${apt.patient.firstName} ${apt.patient.lastName}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${apt.status === 'CONFIRMED' ? 'badge-success' : apt.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'}`}>
                  {apt.status}
                </span>
                {isStaff && apt.status === 'PENDING' && (
                  <button onClick={() => handleStatus(apt.id, 'CONFIRMED')} className="btn-primary text-xs py-1.5">Confirm</button>
                )}
                {apt.status !== 'CANCELLED' && (
                  <button onClick={() => handleCancel(apt.id)} className="text-red-500 text-sm hover:underline">Cancel</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
