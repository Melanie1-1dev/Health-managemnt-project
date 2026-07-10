import { useEffect, useState } from 'react';
import { Brain, Wind, Smile, Phone } from 'lucide-react';
import api from '../lib/api';
import type { MoodEntry } from '../types';

const MOOD_LABELS = ['😢', '😕', '😐', '🙂', '😊'];

export default function MentalHealthPage() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [mood, setMood] = useState(3);
  const [stress, setStress] = useState(3);
  const [sleep, setSleep] = useState(7);
  const [notes, setNotes] = useState('');
  const [resources, setResources] = useState<{
    breathingExercises: Array<{ name: string; steps: string[]; duration: string }>;
    stressTips: string[];
    emergencyContacts: Array<{ name: string; phone: string }>;
  } | null>(null);
  const [activeExercise, setActiveExercise] = useState<number | null>(null);
  const [breathPhase, setBreathPhase] = useState('');

  useEffect(() => {
    api.get('/mental/mood').then((r) => setEntries(r.data)).catch(() => {});
    api.get('/mental/resources').then((r) => setResources(r.data)).catch(() => {});
  }, []);

  const submitCheckIn = async () => {
    await api.post('/mental/mood', { mood, stress, sleep, notes });
    setNotes('');
    api.get('/mental/mood').then((r) => setEntries(r.data)).catch(() => {});
  };

  const startBreathing = (index: number) => {
    setActiveExercise(index);
    const phases = ['Breathe In...', 'Hold...', 'Breathe Out...', 'Hold...'];
    let i = 0;
    setBreathPhase(phases[0]);
    const interval = setInterval(() => {
      i = (i + 1) % phases.length;
      setBreathPhase(phases[i]);
    }, 4000);
    setTimeout(() => { clearInterval(interval); setActiveExercise(null); setBreathPhase(''); }, 60000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Brain className="w-7 h-7 text-teal-600" /> Mental Health & Wellbeing
        </h1>
        <p className="text-slate-600 mt-1">Track your mood, manage stress, and practice guided breathing.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Smile className="w-5 h-5 text-teal-600" /> Daily Check-in</h2>
          <div>
            <label className="block text-sm font-medium mb-2">How are you feeling? {MOOD_LABELS[mood - 1]}</label>
            <input type="range" min={1} max={5} value={mood} onChange={(e) => setMood(+e.target.value)} className="w-full accent-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Stress level: {stress}/5</label>
            <input type="range" min={1} max={5} value={stress} onChange={(e) => setStress(+e.target.value)} className="w-full accent-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Hours of sleep: {sleep}h</label>
            <input type="range" min={0} max={12} value={sleep} onChange={(e) => setSleep(+e.target.value)} className="w-full accent-teal-600" />
          </div>
          <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes about today..." />
          <button onClick={submitCheckIn} className="btn-primary w-full">Save Check-in</button>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Mood History</h2>
          {entries.length === 0 ? (
            <p className="text-slate-500 text-sm">No check-ins yet</p>
          ) : (
            <div className="space-y-2">
              {entries.slice(0, 7).map((e) => (
                <div key={e.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-sm">
                  <span>{new Date(e.date).toLocaleDateString()}</span>
                  <span>{MOOD_LABELS[e.mood - 1]} Stress: {e.stress}/5</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><Wind className="w-5 h-5 text-teal-600" /> Guided Breathing Exercises</h2>
        {activeExercise !== null && (
          <div className="text-center py-8 mb-4 bg-teal-50 rounded-xl">
            <div className="w-24 h-24 bg-teal-200 rounded-full mx-auto mb-4 animate-pulse flex items-center justify-center">
              <Wind className="w-10 h-10 text-teal-700" />
            </div>
            <p className="text-xl font-medium text-teal-800">{breathPhase}</p>
            <p className="text-sm text-teal-600 mt-1">{resources?.breathingExercises[activeExercise]?.name}</p>
          </div>
        )}
        <div className="grid md:grid-cols-3 gap-4">
          {resources?.breathingExercises.map((ex, i) => (
            <button key={ex.name} onClick={() => startBreathing(i)} className="p-4 bg-slate-50 rounded-xl hover:bg-teal-50 transition-colors text-left">
              <p className="font-medium text-sm">{ex.name}</p>
              <p className="text-xs text-slate-500 mt-1">{ex.duration}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Stress Management Tips</h2>
          <ul className="space-y-2">
            {resources?.stressTips.map((tip) => (
              <li key={tip} className="text-sm p-2 bg-slate-50 rounded-lg">{tip}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><Phone className="w-5 h-5 text-red-500" /> Emergency Contacts</h2>
          <div className="space-y-2">
            {resources?.emergencyContacts.map((c) => (
              <div key={c.name} className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                <span className="text-sm font-medium">{c.name}</span>
                <a href={`tel:${c.phone}`} className="text-red-600 font-bold">{c.phone}</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
