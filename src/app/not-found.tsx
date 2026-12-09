import Link from 'next/link';
import { ArrowLeft, Sparkles, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="relative min-h-screen w-full bg-[#07060a] text-white flex items-center justify-center px-4 overflow-hidden">
      {/* Ambient Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[620px] rounded-full bg-violet-600/20 blur-[140px]" />

      <div className="relative z-10 max-w-lg w-full text-center rounded-3xl border border-white/10 bg-[#0e0c18]/80 p-8 sm:p-12 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.6)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Page Not Found</span>
        </div>

        <h1 className="text-7xl sm:text-8xl font-extrabold tracking-tight bg-gradient-to-b from-white via-white/90 to-violet-400/50 bg-clip-text text-transparent">
          404
        </h1>

        <p className="mt-4 text-sm sm:text-base text-white/65 leading-relaxed">
          This page doesn't exist or has been moved. Let's get you back to building your 24/7 AI assistant.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white ring-1 ring-white/20 shadow-lg shadow-violet-600/25 hover:opacity-90 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs sm:text-sm font-medium text-white/85 hover:bg-white/[0.08] transition"
          >
            <LayoutDashboard className="h-4 w-4 text-violet-300" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>
    </main>
  );
}