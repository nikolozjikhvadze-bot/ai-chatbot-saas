'use client';

import { useEffect, useState } from 'react';
import { HelpCircle, Check, X, Loader2 } from 'lucide-react';

interface UnansweredItem {
  id: string;
  question: string;
  created_at: string;
}

export default function UnansweredQuestionsCard({ projectId }: { projectId: string }) {
  const [items, setItems] = useState<UnansweredItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/unanswered`)
      .then((r) => (r.ok ? r.json() : { questions: [] }))
      .then((data) => setItems(data.questions || []))
      .finally(() => setLoading(false));
  }, [projectId]);

  async function handleSave(questionId: string) {
    const answer = (answers[questionId] || '').trim();
    if (!answer) return;
    setSavingId(questionId);
    try {
      const res = await fetch(`/api/projects/${projectId}/unanswered`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, answer }),
      });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== questionId));
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleDismiss(questionId: string) {
    setSavingId(questionId);
    try {
      const res = await fetch(`/api/projects/${projectId}/unanswered`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId }),
      });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== questionId));
      }
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0e0c18] p-6 flex items-center gap-2 text-xs text-white/50">
        <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
        <span>Loading unanswered questions...</span>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-[#0e0c18] p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">
            Unanswered Questions ({items.length})
          </h3>
        </div>
        <span className="text-[11px] text-white/50">
          Teach your bot in 1 click
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-white">{item.question}</p>
              <button
                type="button"
                onClick={() => handleDismiss(item.id)}
                disabled={savingId === item.id}
                className="text-white/40 hover:text-white transition"
                title="Ignore"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={answers[item.id] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                placeholder="Type the answer so your bot learns it..."
                className="flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-white/35 focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSave(item.id)}
                disabled={savingId === item.id || !(answers[item.id] || '').trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40 transition"
              >
                {savingId === item.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>Teach Bot</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}