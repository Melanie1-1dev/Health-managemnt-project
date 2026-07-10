import { useEffect, useState } from 'react';
import { MapPin, Phone, Search, Navigation, AlertCircle } from 'lucide-react';
import api from '../lib/api';
import type { HealthFacility } from '../types';

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [contacts, setContacts] = useState<Array<{ id: string; name: string; phone: string; type: string }>>([]);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [tab, setTab] = useState<'facilities' | 'emergency'>('facilities');

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (district) params.set('district', district);
    api.get(`/facilities?${params}`).then((r) => setFacilities(r.data)).catch(() => {});
  }, [search, district]);

  useEffect(() => {
    api.get('/facilities/emergency-contacts').then((r) => setContacts(r.data)).catch(() => {});
  }, []);

  const findNearby = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        api.get(`/facilities/nearby?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`).then((r) => setFacilities(r.data)).catch(() => {});
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <MapPin className="w-7 h-7 text-teal-600" /> Health Facilities & Emergency
        </h1>
        <p className="text-slate-600 mt-1">Find nearby clinics, hospitals, and emergency contacts.</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('facilities')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'facilities' ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}>
          Health Facilities
        </button>
        <button onClick={() => setTab('emergency')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'emergency' ? 'bg-red-600 text-white' : 'bg-slate-100'}`}>
          Emergency Contacts
        </button>
      </div>

      {tab === 'facilities' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search facilities..." />
            </div>
            <select className="input sm:w-48" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">All Districts</option>
              {['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare', 'Rusizi', 'Bugesera', 'Burera'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <button onClick={findNearby} className="btn-secondary flex items-center gap-2 whitespace-nowrap">
              <Navigation className="w-4 h-4" /> Find Nearby
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {facilities.map((f) => (
              <div key={f.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold">{f.name}</h3>
                    <p className="text-xs text-slate-500">{f.type} • {f.district}</p>
                  </div>
                  {f.isEmergency && <span className="badge badge-danger">Emergency</span>}
                </div>
                <p className="text-sm text-slate-600 flex items-center gap-1 mb-2">
                  <MapPin className="w-3 h-3" /> {f.address}
                </p>
                <p className="text-sm text-teal-600 flex items-center gap-1 mb-2">
                  <Phone className="w-3 h-3" /> {f.phone}
                </p>
                {f.distance !== undefined && (
                  <p className="text-xs text-blue-600 font-medium">{f.distance} km away</p>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                  {f.services.split(',').map((s) => (
                    <span key={s} className="badge badge-info text-[10px]">{s.trim()}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'emergency' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((c) => (
            <div key={c.id} className="card border-red-100 bg-red-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.type}</p>
                </div>
              </div>
              <a href={`tel:${c.phone}`} className="block mt-3 text-center py-2 bg-red-600 text-white rounded-xl font-bold text-lg hover:bg-red-700 transition-colors">
                {c.phone}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
