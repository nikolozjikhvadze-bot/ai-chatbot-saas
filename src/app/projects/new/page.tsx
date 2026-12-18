'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/context/LanguageContext';
import { Sparkles, Globe, FileText, FolderGit2, Loader2, Hotel, ShoppingBag, Smartphone, Palette, Upload, Lock, ArrowRight, Stethoscope, Dumbbell } from 'lucide-react';

async function safeJsonFetch(url: string, options: RequestInit): Promise<any> {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    throw new Error(`სერვერმა დააბრუნა არა-JSON პასუხი (სტატუსი ${res.status}). დასაწყისი: ${text.slice(0, 150)}`);
  }
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.error || `მოთხოვნა ვერ შესრულდა (სტატუსი ${res.status}).`);
  }
  return data;
}

function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
}

function isValidWebsiteUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function resizeIconFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

const PRESET_COLORS = ['#7c3aed', '#2563eb', '#10b981', '#e11d48', '#f59e0b', '#111827'];
const PRESET_ICONS = ['💬', '🤖', '✨', '🎧', '⚡'];

export default function NewProjectPage() {
  const router = useRouter();
  const { t } = useTranslation();

  const [title, setTitle] = useState('');
  const [businessType, setBusinessType] = useState<'hotel' | 'clinic' | 'gym' | 'ecom' | 'mobile_app' | 'general'>('hotel');
  const [activeTab, setActiveTab] = useState<'url' | 'files' | 'folder'>('url');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isFreeUser, setIsFreeUser] = useState(false);
  const [isFreeLimitReached, setIsFreeLimitReached] = useState(false);

  const [botName, setBotName] = useState('AI Assistant');
  const [welcomeMessage, setWelcomeMessage] = useState('Hello! How can I help you today?');
  const [primaryColor, setPrimaryColor] = useState('#7c3aed');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [launcherIcon, setLauncherIcon] = useState('💬');
  const [launcherShape, setLauncherShape] = useState<'circle' | 'rounded' | 'pill'>('circle');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right');

  useEffect(() => {
    async function verifyAccessAndQuota() {
      try {
        const [statusRes, projectsRes] = await Promise.all([
          fetch('/api/user/status'),
          fetch('/api/projects'),
        ]);

        if (statusRes.status === 401) {
          router.replace('/sign-in');
          return;
        }

        const statusData = await statusRes.json();

        if (statusData.isPaid) {
          setIsFreeUser(false);
          setIsFreeLimitReached(false);
          setCheckingAuth(false);
          return;
        }

        setIsFreeUser(true);
        let projectCount = 0;
        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          const projectList = Array.isArray(projectsData)
            ? projectsData
            : projectsData?.projects || projectsData?.data || [];
          projectCount = projectList.length;
        }

        if (projectCount >= 1) {
          setIsFreeLimitReached(true);
        }

        setCheckingAuth(false);
      } catch (err) {
        console.error('Failed to verify subscription status:', err);
        router.replace('/#pricing');
      }
    }
    verifyAccessAndQuota();
  }, [router]);

  const handleCustomIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeIconFile(file);
      setLauncherIcon(resized);
    } catch {
      setError('სურათის წაკითხვა ვერ მოხერხდა.');
    }
  };

  const appendCustomization = (formData: FormData) => {
    formData.append('botName', botName.trim() || title.trim() || 'AI Assistant');
    formData.append('welcomeMessage', welcomeMessage.trim() || 'Hello! How can I help you today?');
    formData.append('primaryColor', primaryColor);
    formData.append('theme', theme);
    formData.append('launcherIcon', launcherIcon);
    formData.append('launcherShape', launcherShape);
    formData.append('position', position);
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('newProjNameRequired'));
      return;
    }

    const normalizedUrl = normalizeWebsiteUrl(websiteUrl);
    if (!normalizedUrl || !isValidWebsiteUrl(normalizedUrl)) {
      setError('გთხოვთ მიუთითოთ სწორი ვებსაიტის მისამართი (მაგ: yourhotel.ge).');
      return;
    }

    setWebsiteUrl(normalizedUrl);
    setIsUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('websiteUrl', normalizedUrl);
    formData.append('businessType', businessType);
    appendCustomization(formData);

    try {
      const data = await safeJsonFetch('/api/ai/analyze', { method: 'POST', body: formData });
      router.push(`/projects/${data.projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('newProjGeneralError'));
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    if (!title.trim()) {
      setError(t('newProjNameRequired'));
      return;
    }

    const selectedFiles = Array.from(e.target.files);
    setIsUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('businessType', businessType);
    appendCustomization(formData);
    selectedFiles.forEach((file) => {
      formData.append('files', file, file.name);
    });

    try {
      const data = await safeJsonFetch('/api/ai/analyze', { method: 'POST', body: formData });
      router.push(`/projects/${data.projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('newProjGeneralError'));
      setIsUploading(false);
    }
  };

  const isCustomImage = launcherIcon.startsWith('data:image/') || launcherIcon.startsWith('http');

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#07060a] text-white flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-3" />
        <p className="text-xs text-white/50">Checking plan &amp; bot quota...</p>
      </div>
    );
  }

  if (isFreeLimitReached) {
    return (
      <div className="min-h-screen w-full bg-[#07060a] text-white flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
        <div className="hidden md:block absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/15 blur-[140px] rounded-full pointer-events-none" />

        <div className="w-full max-w-md bg-white/[0.03] border border-white/10 rounded-3xl p-8 text-center relative z-10 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="h-5 w-5 text-violet-400" />
          </div>
          <h1 className="text-xl font-bold mb-2">Free Plan Limit Reached (1/1 Bot)</h1>
          <p className="text-xs text-white/60 leading-relaxed mb-6">
            Your Free plan includes 1 active AI chatbot and 50 AI replies/month. Upgrade to Starter, Pro, or Scale with a 7-day free trial to create more chatbots and unlock unlimited features.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/#pricing"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-sm font-medium text-white shadow-lg shadow-violet-500/20 hover:opacity-90 transition"
            >
              <span>Start 7-Day Free Trial</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-medium text-white/75 hover:bg-white/10 transition"
            >
              ← {t('backToDashboard')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#07060a] text-white flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      <div className="hidden md:block absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/10 blur-[140px] rounded-full pointer-events-none" />

      <Link
        href="/dashboard"
        className="absolute top-6 left-6 md:top-8 md:left-8 text-sm text-white/60 hover:text-white flex items-center gap-2 transition"
      >
        ← {t('backToDashboard')}
      </Link>

      <div className="w-full max-w-2xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-10 md:backdrop-blur-xl relative z-10 shadow-2xl mt-10 md:mt-0">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
            <span>AI Assistant Setup</span>
          </div>
          {isFreeUser && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span>Free Plan • 1/1 Bot Included</span>
            </div>
          )}
        </div>

        <h1 className="text-2xl font-bold text-center mb-2 bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
          {t('newProjHeading')}
        </h1>
        <p className="text-xs text-white/50 text-center mb-6">
          {t('newProjSubheading')}
        </p>

        {/* Business Type Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-6">
          <button
            type="button"
            onClick={() => setBusinessType('hotel')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'hotel'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <Hotel className="h-4 w-4 mb-1 text-violet-400" />
            {t('bizHotel')}
          </button>
          <button
            type="button"
            onClick={() => setBusinessType('clinic')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'clinic'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <Stethoscope className="h-4 w-4 mb-1 text-sky-400" />
            Clinic
          </button>
          <button
            type="button"
            onClick={() => setBusinessType('gym')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'gym'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <Dumbbell className="h-4 w-4 mb-1 text-amber-400" />
            Gym / Fitness
          </button>
          <button
            type="button"
            onClick={() => setBusinessType('ecom')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'ecom'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <ShoppingBag className="h-4 w-4 mb-1 text-fuchsia-400" />
            {t('bizEcommerce')}
          </button>
          <button
            type="button"
            onClick={() => {
              setBusinessType('mobile_app');
              setActiveTab('folder');
            }}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'mobile_app'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <Smartphone className="h-4 w-4 mb-1 text-emerald-400" />
            Mobile App
          </button>
          <button
            type="button"
            onClick={() => setBusinessType('general')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
              businessType === 'general'
                ? 'border-violet-500 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10'
                : 'border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05]'
            }`}
          >
            <Sparkles className="h-4 w-4 mb-1 text-cyan-400" />
            {t('bizGeneral')}
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-white/70 mb-1.5">
              {t('newProjNameLabel')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                businessType === 'mobile_app'
                  ? 'e.g., MyFitness Mobile App'
                  : t('newProjNamePlaceholder')
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500 transition"
            />
          </div>

          {/* UI & Launcher Button Customization + Live Mini Preview */}
          <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
              <Palette className="h-4 w-4" />
              <span>Customize Chatbot &amp; Floating Button</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] text-white/60 mb-1">Bot Display Name</label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    placeholder="AI Assistant"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-white/60 mb-1">Welcome Message</label>
                  <input
                    type="text"
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    placeholder="Hello! How can I help you today?"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label className="block text-[11px] text-white/60 mb-1.5">Brand Color</label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setPrimaryColor(color)}
                          style={{ backgroundColor: color }}
                          className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                            primaryColor === color ? 'border-white scale-110' : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                        />
                      ))}
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-6 h-6 rounded-full bg-transparent border-0 cursor-pointer"
                        title="Custom color"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-white/60 mb-1.5">Theme</label>
                    <div className="flex rounded-lg border border-white/10 overflow-hidden text-[11px]">
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        className={`px-2.5 py-1.5 cursor-pointer transition ${
                          theme === 'dark' ? 'bg-white/15 text-white font-semibold' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Dark
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        className={`px-2.5 py-1.5 cursor-pointer transition ${
                          theme === 'light' ? 'bg-white text-black font-semibold' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Light
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-white/60 mb-1.5">Floating Button Icon</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {PRESET_ICONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setLauncherIcon(icon)}
                        className={`w-8 h-8 rounded-lg border text-sm flex items-center justify-center cursor-pointer transition ${
                          launcherIcon === icon
                            ? 'border-violet-400 bg-violet-500/20'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                    <label
                      className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition ${
                        isCustomImage
                          ? 'border-violet-400 bg-violet-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleCustomIconUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="block text-[11px] text-white/60 mb-1.5">Button Shape</label>
                    <div className="flex rounded-lg border border-white/10 overflow-hidden text-[11px]">
                      {(['circle', 'rounded', 'pill'] as const).map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => setLauncherShape(shape)}
                          className={`px-2.5 py-1.5 capitalize cursor-pointer transition ${
                            launcherShape === shape ? 'bg-white/15 text-white font-semibold' : 'text-white/50 hover:text-white'
                          }`}
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-white/60 mb-1.5">Position</label>
                    <div className="flex rounded-lg border border-white/10 overflow-hidden text-[11px]">
                      <button
                        type="button"
                        onClick={() => setPosition('bottom-right')}
                        className={`px-2 py-1.5 cursor-pointer transition ${
                          position === 'bottom-right' ? 'bg-white/15 text-white font-semibold' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Right
                      </button>
                      <button
                        type="button"
                        onClick={() => setPosition('bottom-left')}
                        className={`px-2 py-1.5 cursor-pointer transition ${
                          position === 'bottom-left' ? 'bg-white/15 text-white font-semibold' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Left
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Mini Preview */}
              <div className="space-y-3">
                <div
                  className={`rounded-2xl border overflow-hidden shadow-lg text-xs transition ${
                    theme === 'dark'
                      ? 'bg-[#0d0c14] border-white/15 text-white'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                >
                  <div
                    style={{ backgroundColor: primaryColor }}
                    className="px-3.5 py-2.5 text-white font-semibold flex items-center justify-between"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      {isCustomImage ? (
                        <img src={launcherIcon} alt="" className="w-4 h-4 rounded-full object-cover" />
                      ) : (
                        <span>{launcherIcon}</span>
                      )}
                      <span>{botName || 'AI Assistant'}</span>
                    </span>
                    <span className="text-[10px] opacity-80">Online</span>
                  </div>
                  <div className="p-3 space-y-2">
                    <div
                      className={`p-2.5 rounded-xl rounded-bl-none max-w-[90%] text-[11px] leading-snug ${
                        theme === 'dark' ? 'bg-white/10 text-white/90' : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {welcomeMessage || 'Hello! How can I help you today?'}
                    </div>
                    <div className="flex justify-end">
                      <div
                        style={{ backgroundColor: primaryColor }}
                        className="px-2.5 py-1.5 rounded-xl rounded-br-none text-white text-[11px]"
                      >
                        Pricing?
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Floating Launcher Button Preview */}
                <div className={`flex ${position === 'bottom-left' ? 'justify-start' : 'justify-end'}`}>
                  <div
                    style={{ backgroundColor: primaryColor }}
                    className={`text-white shadow-lg flex items-center justify-center gap-1.5 font-semibold text-xs overflow-hidden ${
                      launcherShape === 'circle'
                        ? 'w-12 h-12 rounded-full text-xl'
                        : launcherShape === 'rounded'
                        ? 'w-12 h-12 rounded-2xl text-xl'
                        : 'px-4 h-11 rounded-full text-sm'
                    }`}
                  >
                    {isCustomImage ? (
                      <img src={launcherIcon} alt="" className="w-7 h-7 rounded-full object-cover" />
                    ) : (
                      <span>{launcherIcon}</span>
                    )}
                    {launcherShape === 'pill' && <span>Chat</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Source Tabs */}
          <div className="flex border-b border-white/10 pb-2 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`text-xs font-medium pb-2 transition flex items-center gap-1.5 border-b-2 -mb-2 cursor-pointer ${
                activeTab === 'url' ? 'border-violet-500 text-white' : 'border-transparent text-white/40 hover:text-white/70'
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> {t('tabWebsiteUrl')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('files')}
              className={`text-xs font-medium pb-2 transition flex items-center gap-1.5 border-b-2 -mb-2 cursor-pointer ${
                activeTab === 'files' ? 'border-violet-500 text-white' : 'border-transparent text-white/40 hover:text-white/70'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> {t('tabDocuments')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('folder')}
              className={`text-xs font-medium pb-2 transition flex items-center gap-1.5 border-b-2 -mb-2 cursor-pointer ${
                activeTab === 'folder' ? 'border-violet-500 text-white' : 'border-transparent text-white/40 hover:text-white/70'
              }`}
            >
              <FolderGit2 className="h-3.5 w-3.5" /> {t('tabCodeFolder')}
            </button>
          </div>

          {/* Tab 1: URL Input */}
          {activeTab === 'url' && (
            <form onSubmit={handleUrlSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  {t('lblWebsiteUrl')}
                </label>
                <input
                  type="text"
                  inputMode="url"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  onBlur={() => {
                    if (websiteUrl.trim()) {
                      setWebsiteUrl(normalizeWebsiteUrl(websiteUrl));
                    }
                  }}
                  placeholder="yourhotel.ge"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-sm font-medium text-white shadow-lg shadow-violet-500/20 hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {t('newProjAnalyzing')}
                  </>
                ) : (
                  t('btnGenerateBot')
                )}
              </button>
            </form>
          )}

          {/* Tab 2: Document Upload */}
          {activeTab === 'files' && (
            <div className="pt-2">
              <div className="p-6 rounded-2xl border border-dashed border-violet-500/40 bg-violet-500/[0.03] flex flex-col items-center justify-center text-center relative hover:border-violet-500 hover:bg-violet-500/[0.05] transition cursor-pointer group">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.doc,.docx"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed z-20"
                />
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center mb-3 shadow-lg shadow-violet-500/20 group-hover:scale-110 transition">
                  📄
                </div>
                <h3 className="font-semibold text-sm mb-1">{t('lblUploadFiles')}</h3>
                <p className="text-[11px] text-white/50 max-w-xs">
                  {t('descUploadFiles')}
                </p>

                {isUploading && (
                  <div className="mt-3 flex items-center gap-2 text-violet-400 text-xs animate-pulse">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('newProjAnalyzing')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Folder Upload */}
          {activeTab === 'folder' && (
            <div className="pt-2">
              <div className="p-6 rounded-2xl border border-dashed border-white/20 bg-white/[0.02] flex flex-col items-center justify-center text-center relative hover:border-white/40 transition cursor-pointer group">
                <input
                  type="file"
                  multiple
                  // @ts-ignore
                  webkitdirectory=""
                  directory=""
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed z-20"
                />
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                  {businessType === 'mobile_app' ? '📱' : '📁'}
                </div>
                <h3 className="font-semibold text-sm mb-1">
                  {businessType === 'mobile_app'
                    ? 'Select Full Mobile App Folder'
                    : t('newProjSelectFolderTitle')}
                </h3>
                <p className="text-[11px] text-white/50 max-w-xs">
                  {businessType === 'mobile_app'
                    ? 'Upload your React Native, Flutter, iOS, or Android project folder so the AI learns all screens and features'
                    : t('newProjSelectFolderDesc')}
                </p>

                {isUploading && (
                  <div className="mt-3 flex items-center gap-2 text-violet-400 text-xs animate-pulse">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('newProjAnalyzing')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}