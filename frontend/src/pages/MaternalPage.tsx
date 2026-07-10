import { useEffect, useState } from 'react';
import { Baby, Syringe, Apple } from 'lucide-react';
import api from '../lib/api';

interface PregnancyRecord {
  id: string;
  dueDate: string;
  currentWeek: number;
  weight?: number;
  vaccinations: Array<{ id: string; vaccineName: string; scheduledDate: string; status: string }>;
}

export default function MaternalPage() {
  const [records, setRecords] = useState<PregnancyRecord[]>([]);
  const [nutrition, setNutrition] = useState<{ pregnancy: Array<{ week: string; advice: string }>; child: Array<{ age: string; advice: string }> } | null>(null);
  const [tab, setTab] = useState<'pregnancy' | 'vaccination' | 'nutrition'>('pregnancy');

  useEffect(() => {
    api.get('/maternal/pregnancy').then((r) => setRecords(r.data)).catch(() => {});
    api.get('/maternal/nutrition').then((r) => setNutrition(r.data)).catch(() => {});
  }, []);

  const currentRecord = records[0];
  const progress = currentRecord ? Math.min((currentRecord.currentWeek / 40) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Baby className="w-7 h-7 text-teal-600" /> Maternal & Child Health
        </h1>
        <p className="text-slate-600 mt-1">Pregnancy tracking, vaccination schedules, and nutrition advice.</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'pregnancy' as const, label: 'Pregnancy', icon: Baby },
          { id: 'vaccination' as const, label: 'Vaccinations', icon: Syringe },
          { id: 'nutrition' as const, label: 'Nutrition', icon: Apple },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === id ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'pregnancy' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {currentRecord ? (
            <>
              <div className="card">
                <h2 className="font-semibold mb-4">Pregnancy Progress</h2>
                <div className="text-center mb-4">
                  <p className="text-4xl font-bold text-teal-600">Week {currentRecord.currentWeek}</p>
                  <p className="text-sm text-slate-500">Due: {new Date(currentRecord.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-teal-600 h-3 rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-slate-500 mt-2 text-center">{Math.round(progress)}% complete</p>
                {currentRecord.weight && (
                  <p className="text-sm text-slate-600 mt-4 text-center">Current weight: {currentRecord.weight} kg</p>
                )}
              </div>
              <div className="card">
                <h2 className="font-semibold mb-4">ANC Checklist</h2>
                <ul className="space-y-2 text-sm">
                  {['Take folic acid daily', 'Attend ANC visit this month', 'Monitor fetal movements', 'Eat iron-rich foods', 'Stay hydrated'].map((item) => (
                    <li key={item} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                      <span className="w-2 h-2 bg-teal-500 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="card col-span-2 text-center py-12 text-slate-500">
              No pregnancy record yet. Contact your health center to start ANC tracking.
            </div>
          )}
        </div>
      )}

      {tab === 'vaccination' && (
        <div className="card">
          <h2 className="font-semibold mb-4">Vaccination Schedule</h2>
          <div className="space-y-3">
            {[
              { name: 'BCG', age: 'At birth', status: 'completed' },
              { name: 'OPV-0', age: 'At birth', status: 'completed' },
              { name: 'DPT-HepB-Hib 1', age: '6 weeks', status: 'scheduled' },
              { name: 'DPT-HepB-Hib 2', age: '10 weeks', status: 'scheduled' },
              { name: 'DPT-HepB-Hib 3', age: '14 weeks', status: 'scheduled' },
              { name: 'Measles-Rubella 1', age: '9 months', status: 'scheduled' },
              { name: 'Measles-Rubella 2', age: '15 months', status: 'scheduled' },
            ].map((v) => (
              <div key={v.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-medium text-sm">{v.name}</p>
                  <p className="text-xs text-slate-500">{v.age}</p>
                </div>
                <span className={`badge ${v.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{v.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'nutrition' && nutrition && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-semibold mb-4">Pregnancy Nutrition</h2>
            <div className="space-y-3">
              {nutrition.pregnancy.map((n) => (
                <div key={n.week} className="p-3 bg-teal-50 rounded-xl">
                  <p className="font-medium text-sm text-teal-800">Weeks {n.week}</p>
                  <p className="text-sm text-slate-600 mt-1">{n.advice}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h2 className="font-semibold mb-4">Child Nutrition</h2>
            <div className="space-y-3">
              {nutrition.child.map((n) => (
                <div key={n.age} className="p-3 bg-blue-50 rounded-xl">
                  <p className="font-medium text-sm text-blue-800">Age {n.age}</p>
                  <p className="text-sm text-slate-600 mt-1">{n.advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
