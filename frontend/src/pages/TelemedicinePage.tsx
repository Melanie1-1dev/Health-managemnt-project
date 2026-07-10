import { useEffect, useState, useRef } from 'react';
import { Video, Send, MessageSquare } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Consultation, ChatMessage } from '../types';

export default function TelemedicinePage() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [providers, setProviders] = useState<Array<{ id: string; firstName: string; lastName: string }>>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConsultations = () => api.get('/telemedicine').then((r) => setConsultations(r.data)).catch(() => {});
  useEffect(() => { loadConsultations(); }, []);

  useEffect(() => {
    if (selected) {
      api.get(`/telemedicine/${selected}/messages`).then((r) => setMessages(r.data)).catch(() => {});
    }
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startConsultation = async (providerId: string) => {
    const { data } = await api.post('/telemedicine', { providerId });
    setSelected(data.id);
    loadConsultations();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selected) return;
    const { data } = await api.post(`/telemedicine/${selected}/messages`, { content: input });
    setMessages((prev) => [...prev, data]);
    setInput('');
  };

  const requestProviders = async () => {
    const { data } = await api.get('/facilities/providers');
    setProviders(data);
  };

  const isPatient = user?.role === 'PATIENT';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Video className="w-7 h-7 text-teal-600" /> Telemedicine
          </h1>
          <p className="text-slate-600 mt-1">Online consultations and chat with healthcare workers.</p>
        </div>
        {isPatient && (
          <button onClick={requestProviders} className="btn-primary flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> New Consultation
          </button>
        )}
      </div>

      {providers.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-3">Select a Provider</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {providers.map((p) => (
              <button key={p.id} onClick={() => startConsultation(p.id)} className="p-3 bg-slate-50 rounded-xl hover:bg-teal-50 text-left transition-colors">
                <p className="font-medium">Dr. {p.firstName} {p.lastName}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6 h-[500px]">
        <div className="card overflow-y-auto">
          <h2 className="font-semibold mb-3">Consultations</h2>
          {consultations.length === 0 ? (
            <p className="text-slate-500 text-sm">No consultations yet</p>
          ) : (
            consultations.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c.id)}
                className={`w-full text-left p-3 rounded-xl mb-2 transition-colors ${selected === c.id ? 'bg-teal-100' : 'bg-slate-50 hover:bg-slate-100'}`}
              >
                <p className="font-medium text-sm">
                  {isPatient ? `Dr. ${c.provider?.firstName} ${c.provider?.lastName}` : `${c.patient?.firstName} ${c.patient?.lastName}`}
                </p>
                <span className={`badge text-[10px] mt-1 ${c.status === 'ACTIVE' ? 'badge-success' : 'badge-info'}`}>{c.status}</span>
              </button>
            ))
          )}
        </div>

        <div className="card lg:col-span-2 flex flex-col">
          {selected ? (
            <>
              <div className="flex-1 overflow-y-auto space-y-3 mb-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.user?.firstName === user?.firstName ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-3 py-2 rounded-xl text-sm ${
                      msg.user?.firstName === user?.firstName ? 'bg-teal-600 text-white' : 'bg-slate-100'
                    }`}>
                      <p className="text-[10px] opacity-70 mb-0.5">{msg.user?.firstName}</p>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={sendMessage} className="flex gap-2 border-t pt-3">
                <input className="input flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." />
                <button type="submit" className="btn-primary px-4"><Send className="w-4 h-4" /></button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Select a consultation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
