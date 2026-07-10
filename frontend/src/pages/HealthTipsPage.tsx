import { useEffect, useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { HealthTip } from '../types';

export default function HealthTipsPage() {
  const { user } = useAuth();
  const [tips, setTips] = useState<HealthTip[]>([]);
  const [aiTips, setAiTips] = useState<Array<{ title: string; content: string; category: string }>>([]);
  const [loading, setLoading] = useState(false);
  const lang = user?.language || 'en';

  useEffect(() => {
    api.get('/tips/personalized').then((r) => setTips(r.data)).catch(() => {});
  }, []);

  const getPersonalized = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/personalized-tips', { language: lang });
      setAiTips(data.tips);
    } finally {
      setLoading(false);
    }
  };

  const markRead = (id: string) => {
    api.post(`/tips/${id}/read`).catch(() => {});
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-teal-600" /> Health Tips & Resources
          </h1>
          <p className="text-slate-600 mt-1">Educational resources personalized to your health needs.</p>
        </div>
        <button onClick={getPersonalized} disabled={loading} className="btn-primary flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> {loading ? 'Generating...' : 'AI Personalized Tips'}
        </button>
      </div>

      {aiTips.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-teal-700 flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI Recommendations</h2>
          {aiTips.map((tip, i) => (
            <div key={i} className="card border-teal-200 bg-teal-50/30">
              <span className="badge badge-info mb-2">{tip.category}</span>
              <h3 className="font-semibold">{tip.title}</h3>
              <p className="text-sm text-slate-600 mt-1">{tip.content}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {tips.map((tip) => (
          <div key={tip.id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => markRead(tip.id)}>
            <span className="badge badge-info mb-2">{tip.category}</span>
            <h3 className="font-semibold">{lang === 'rw' && tip.titleRw ? tip.titleRw : tip.title}</h3>
            <p className="text-sm text-slate-600 mt-2">{lang === 'rw' && tip.contentRw ? tip.contentRw : tip.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
