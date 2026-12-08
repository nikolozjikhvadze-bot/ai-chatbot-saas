'use client';

import { useEffect, useState } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';

const COLOR_PRESETS = ['#7c3aed', '#2563eb', '#10b981', '#e11d48', '#f59e0b', '#0f172a'];
const ICON_PRESETS = ['💬', '🤖', '✨', '🎧', '⚡'];

export default function BotSettingsTab({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [botName, setBotName] = useState('AI Assistant');
  const [welcomeMessage, setWelcomeMessage] = useState('Hello! How can I help you today?');
  const [primaryColor, setPrimaryColor] = useState('#7c3aed');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [launcherIcon, setLauncherIcon] = useState('💬');
  const [launcherShape, setLauncherShape] = useState<'circle' | 'rounded' | 'pill'>('circle');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/settings`)
      .then((r) => r.json())
      .then((d) => {
        if (d.welcomeMessage) setWelcomeMessage(d.welcomeMessage);
        if (typeof d.systemPrompt === 'string') setSystemPrompt(d.systemPrompt);
        if (typeof d.isActive === 'boolean') setIsActive(d.isActive);
        const wc = d.widgetConfig || {};
        if (wc.botName) setBotName(wc.botName);
        if (wc.primaryColor) setPrimaryColor(wc.primaryColor);
        if (wc.theme === 'light' || wc.theme === 'dark') setTheme(wc.theme);
        if (wc.launcherIcon) setLauncherIcon(wc.launcherIcon);
        if (wc.launcherShape) setLauncherShape(wc.launcherShape);
        if (wc.position) setPosition(wc.position);
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botName,
          welcomeMessage,
          primaryColor,
          theme,
          launcherIcon,
          launcherShape,
          position,
          systemPrompt,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'err', text: data.error || 'Failed to save changes.' });
      } else {
        setStatus({ type: 'ok', text: 'Settings updated! Changes are live on your widget immediately.' });
      }
    } catch {
      setStatus({ type: 'err', text: 'Network error.' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-6 text-xs text-white/50">Loading bot settings...</div>;
  }

  return (
    <form onSubmit={handleSave} className="p-6 md:p-8 rounded-3xl border border-white/10 bg-[#0d0c14] space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-lg font-bold text-white">Edit Widget & AI Behavior</h3>
          <p className="text-xs text-white/50 mt-1">
            Changes apply immediately to your embedded website widget and mobile WebView.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-violet-500"
          />
          <span>Bot Active</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs text-white/60 mb-1.5">Bot Display Name</label>
          <input
            type="text"
            value={botName}
            onChange={(e) => setBotName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs text-white/60 mb-1.5">Welcome Message</label>
          <input
            type="text"
            value={welcomeMessage}
            onChange={(e) => setWelcomeMessage(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs text-white/60 mb-2">Brand Color</label>
          <div className="flex items-center gap-2 flex-wrap">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPrimaryColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition cursor-pointer ${
                  primaryColor === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-7 w-7 rounded cursor-pointer bg-transparent border-0"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-white/60 mb-2">Launcher Icon</label>
          <div className="flex items-center gap-2">
            {ICON_PRESETS.map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => setLauncherIcon(ic)}
                className={`h-9 w-9 rounded-xl border text-base flex items-center justify-center cursor-pointer transition ${
                  launcherIcon === ic
                    ? 'border-violet-500 bg-violet-500/20'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs text-white/60 mb-2">Theme</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs text-white"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-white/60 mb-2">Shape</label>
            <select
              value={launcherShape}
              onChange={(e) => setLauncherShape(e.target.value as any)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs text-white"
            >
              <option value="circle">Circle</option>
              <option value="rounded">Rounded</option>
              <option value="pill">Pill</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-white/60 mb-2">Position</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as any)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs text-white"
            >
              <option value="bottom-right">Right</option>
              <option value="bottom-left">Left</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs text-white/60 mb-1.5">
          AI Instructions / Knowledge Summary (System Prompt)
        </label>
        <textarea
          rows={5}
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          placeholder="Add custom rules, discounts, working hours, or instructions for your AI assistant..."
          className="w-full rounded-xl border border-white/15 bg-black/40 p-4 text-xs sm:text-sm text-white focus:border-violet-500 focus:outline-none leading-relaxed"
        />
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>

        {status && (
          <div className={`flex items-center gap-2 text-xs ${status.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
            {status.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <span>{status.text}</span>
          </div>
        )}
      </div>
    </form>
  );
}