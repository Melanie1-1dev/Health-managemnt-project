import { useEffect, useState } from 'react';
import { Pill, Plus, Check, Bell } from 'lucide-react';
import api from '../lib/api';
import type { Medication } from '../types';

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', dosage: '', frequency: 'Once daily', times: ['08:00'], notes: '' });

  const load = () => api.get('/medications').then((r) => {
    setMedications(r.data.map((m: Medication & { times: string }) => ({
      ...m,
      times: typeof m.times === 'string' ? JSON.parse(m.times as unknown as string) : m.times,
    })));
  }).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/medications', { ...form, startDate: new Date().toISOString() });
    setShowForm(false);
    setForm({ name: '', dosage: '', frequency: 'Once daily', times: ['08:00'], notes: '' });
    load();
  };

  const markTaken = async (id: string) => {
    await api.post(`/medications/${id}/log`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Pill className="w-7 h-7 text-teal-600" /> Medication Reminders
          </h1>
          <p className="text-slate-600 mt-1">Track medications with in-app reminders and logs.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Medication
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card space-y-4">
          <h2 className="font-semibold">Add New Medication</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Medication Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Dosage</label>
              <input className="input" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="500mg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Frequency</label>
              <select className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                {['Once daily', 'Twice daily', 'Three times daily', 'As needed'].map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reminder Time</label>
              <input type="time" className="input" value={form.times[0]} onChange={(e) => setForm({ ...form, times: [e.target.value] })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {medications.length === 0 ? (
          <div className="card col-span-2 text-center py-12 text-slate-500">No medications added yet</div>
        ) : (
          medications.map((med) => (
            <div key={med.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{med.name}</h3>
                  <p className="text-sm text-slate-500">{med.dosage} • {med.frequency}</p>
                </div>
                <Bell className="w-5 h-5 text-teal-500" />
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {(Array.isArray(med.times) ? med.times : []).map((t: string) => (
                  <span key={t} className="badge badge-info">{t}</span>
                ))}
              </div>
              <button onClick={() => markTaken(med.id)} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                <Check className="w-4 h-4" /> Mark as Taken
              </button>
              {med.logs && med.logs.length > 0 && (
                <p className="text-xs text-slate-400 mt-2 text-center">
                  Last taken: {new Date(med.logs[0].takenAt).toLocaleString()}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
