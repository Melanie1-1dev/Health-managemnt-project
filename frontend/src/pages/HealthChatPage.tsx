import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import api from '../lib/api';
import type { ChatMessage } from '../types';

export default function HealthChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<'en' | 'rw'>('en');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get('/ai/chat/history').then((r) => setMessages(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      content: input,
      isAI: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.isAI ? 'assistant' as const : 'user' as const,
        content: m.content,
      }));
      const { data } = await api.post('/ai/chat', { message: input, language, conversationHistory: history });
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        content: data.reply,
        isAI: true,
        createdAt: new Date().toISOString(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = language === 'en'
    ? ['How can I prevent malaria?', 'What should I eat during pregnancy?', 'Tips for managing stress']
    : ['Nshobora kwirinda malariya gute?', 'Ni indyo iyihe nkwiye kurya mu bwiyongere?', 'Inama zo gukemura ihungabana'];

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Bot className="w-7 h-7 text-teal-600" /> Health Chat Assistant
        </h1>
        <p className="text-slate-600 mt-1">Ask health questions in English or Kinyarwanda.</p>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-lg text-sm ${language === 'en' ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}>English</button>
          <button onClick={() => setLanguage('rw')} className={`px-3 py-1 rounded-lg text-sm ${language === 'rw' ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}>Kinyarwanda</button>
        </div>
      </div>

      <div className="card flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4 p-2">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="w-12 h-12 text-teal-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Ask me anything about health and wellness!</p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setInput(s)} className="text-xs px-3 py-1.5 bg-teal-50 text-teal-700 rounded-full hover:bg-teal-100">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.isAI ? '' : 'flex-row-reverse'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.isAI ? 'bg-teal-100' : 'bg-blue-100'}`}>
                {msg.isAI ? <Bot className="w-4 h-4 text-teal-600" /> : <User className="w-4 h-4 text-blue-600" />}
              </div>
              <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${msg.isAI ? 'bg-slate-100 text-slate-800' : 'bg-teal-600 text-white'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />
              </div>
              <div className="bg-slate-100 px-4 py-2.5 rounded-2xl text-sm text-slate-500">Thinking...</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="border-t border-slate-100 p-3 flex gap-2">
          <input
            className="input flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === 'en' ? 'Type your health question...' : 'Andika ikibazo cyawe cy\'ubuzima...'}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary px-4">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
