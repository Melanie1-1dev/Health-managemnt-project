import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { Stethoscope, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../lib/api';
import type { SymptomCheckResult } from '../types';

const COMMON_SYMPTOMS = [
  'Fever', 'Headache', 'Cough', 'Chest pain', 'Nausea', 'Fatigue', 'Diarrhea', 'Rash', 'Body aches', 'Sore throat',
];

export default function SymptomCheckerPage() {
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState('');
  const [language, setLanguage] = useState<'en' | 'rw'>('en');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SymptomCheckResult | null>(null);

  const toggleSymptom = (s: string) => {
    setSelected((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const handleCheck = async () => {
    const symptoms = [...selected, ...(custom ? [custom] : [])];
    if (!symptoms.length) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/symptom-check', { symptoms, language });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const urgencyColor = {
    low: 'badge-success',
    medium: 'badge-warning',
    high: 'badge-danger',
    emergency: 'badge-danger',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={Stethoscope}
        title="AI Symptom Checker"
        description="Select your symptoms for AI-powered assessment and recommended next steps."
      />

      <div className="card space-y-4">
        <div className="flex gap-2">
          <button onClick={() => setLanguage('en')} className={`tab-btn ${language === 'en' ? 'tab-btn-active' : ''}`}>English</button>
          <button onClick={() => setLanguage('rw')} className={`tab-btn ${language === 'rw' ? 'tab-btn-active' : ''}`}>Kinyarwanda</button>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Select symptoms</label>
          <div className="flex flex-wrap gap-2">
            {COMMON_SYMPTOMS.map((s) => (
              <button
                key={s}
                onClick={() => toggleSymptom(s)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  selected.includes(s) ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200 hover:border-teal-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Other symptoms</label>
          <input className="input" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Describe any other symptoms..." />
        </div>

        <button onClick={handleCheck} disabled={loading || (!selected.length && !custom)} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : 'Check Symptoms'}
        </button>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Assessment Results</h2>
              <span className={`badge ${urgencyColor[result.urgency]}`}>Urgency: {result.urgency}</span>
            </div>

            <h3 className="text-sm font-medium text-slate-700 mb-2">Possible Conditions</h3>
            <div className="space-y-2 mb-4">
              {result.possibleConditions.map((c, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{c.name}</span>
                    <span className="badge badge-info">{c.probability}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-medium text-slate-700 mb-2">Recommended Next Steps</h3>
            <ul className="space-y-2">
              {result.nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-3 alert-warning">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
}
