'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle2, Globe } from 'lucide-react';

export default function RetrainKnowledgeCard({
  projectId,
  initialUrl = '',
}: {
  projectId: string;
  initialUrl?: string;
}) {
  const [sourceUrl, setSourceUrl] = useState(initialUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function handleRetrain(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setStatus('');
    setError('');

    try {
      const res = await fetch(`/api/projects/${projectId}/retrain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Retrain failed');
      }
      setStatus(`Synced ${data.characters.toLocaleString()} characters from ${data.sourceUrl}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleRetrain}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-violet-400" />
        <h3 className="text-sm font-semibold text-white">Re-train Knowledge Base from Website</h3>
      </div>
      <p className="text-xs text-white/60">
        Updated your pricing or pages? Enter your website URL to refresh what your bot knows in one click.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          required
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="https://example.com"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Syncing...' : 'Re-train Bot'}</span>
        </button>
      </div>

      {status && (
        <p className="flex items-center gap-1.5 text-xs text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </p>
      )}
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </form>
  );
}