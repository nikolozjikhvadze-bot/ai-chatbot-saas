'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function EmbedChatPage() {
  const { botId } = useParams<{ botId: string }>();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [visitorId, setVisitorId] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = `yourbot_visitor_${botId}`;
    let id = localStorage.getItem(key);
    if (!id) {
      id = `mob_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(key, id);
    }
    setVisitorId(id);
  }, [botId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || !botId) return;

    const updated: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setInput('');
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch(`/api/relay/${botId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: updated.slice(-10),
          visitorId,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || data.error || 'Sorry, something went wrong.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#08070c] text-white flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-semibold">AI Assistant</span>
        </div>
        <span className="text-[11px] text-white/50">Online</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-br-none'
                  : 'bg-white/10 text-white/90 rounded-bl-none border border-white/5'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-white/40 animate-pulse">Typing...</div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-black/40 flex gap-2 shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-sm font-medium disabled:opacity-50 cursor-pointer"
        >
          Send
        </button>
      </form>

      <div className="text-center py-1.5 border-t border-white/5 bg-black/60 text-[10px] text-white/40 shrink-0">
        Powered by{' '}
        <a
          href="https://yourbot.site"
          target="_blank"
          rel="noreferrer"
          className="text-violet-400 font-semibold"
        >
          YourBot.site
        </a>
      </div>
    </div>
  );
}