'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calculator, Clock, TrendingUp, MessageSquare, ArrowRight } from 'lucide-react';

export default function ROICalculator() {
  const [monthlyVisitors, setMonthlyVisitors] = useState(10000);
  const [avgLeadValue, setAvgLeadValue] = useState(80);

  const totalInquiries = Math.round(monthlyVisitors * 0.04);
  const automatedReplies = Math.round(totalInquiries * 0.8);
  const hoursSaved = Math.max(1, Math.round((automatedReplies * 4) / 60));
  const extraLeads = Math.max(1, Math.round(automatedReplies * 0.08));
  const estimatedRevenue = extraLeads * avgLeadValue;

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="relative rounded-3xl border border-white/10 bg-[#0b0a12] p-6 sm:p-10 md:backdrop-blur-md shadow-[0_24px_70px_-20px_rgba(139,92,246,0.22)]">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        <div className="flex flex-col gap-3 text-center max-w-2xl mx-auto">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300">
            <Calculator className="h-3.5 w-3.5" />
            <span>ROI Calculator</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            See What 24/7 AI Saves You Every Month
          </h2>
          <p className="text-sm text-white/65">
            Adjust your monthly traffic and average customer value to estimate saved support hours and captured leads.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 items-center">
          {/* Sliders */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#07060b] p-5">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="font-medium text-white/75">Monthly Website Visitors</span>
                <span className="font-bold text-white font-mono tabular-nums">
                  {monthlyVisitors.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={100000}
                step={500}
                value={monthlyVisitors}
                onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-white/45 tabular-nums">
                <span>500</span>
                <span>100,000</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#07060b] p-5">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="font-medium text-white/75">Avg. Order / Lead Value</span>
                <span className="font-bold text-white font-mono tabular-nums">${avgLeadValue}</span>
              </div>
              <input
                type="range"
                min={20}
                max={500}
                step={10}
                value={avgLeadValue}
                onChange={(e) => setAvgLeadValue(Number(e.target.value))}
                className="w-full accent-fuchsia-500 cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-white/45 tabular-nums">
                <span>$20</span>
                <span>$500</span>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#0f0d19] p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-white/65">
                <MessageSquare className="h-4 w-4 text-violet-400" />
                <span>Automated Replies / mo</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-white font-mono tabular-nums">
                {automatedReplies.toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f0d19] p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-white/65">
                <Clock className="h-4 w-4 text-cyan-400" />
                <span>Support Time Saved</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-white font-mono tabular-nums">
                {hoursSaved} hrs/mo
              </p>
            </div>

            <div className="sm:col-span-2 rounded-2xl border border-violet-500/35 bg-gradient-to-br from-violet-600/20 to-fuchsia-600/10 p-5 shadow-[0_14px_38px_-12px_rgba(139,92,246,0.35)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-violet-200">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  <span>Est. Estimate based on your inputs ({extraLeads} extra leads/mo)</span>
                </div>
                <p className="mt-1 text-3xl font-bold text-white font-mono tabular-nums">
                  ${estimatedRevenue.toLocaleString()}/mo
                </p>
                <p className="mt-1 text-[11px] font-medium text-white/60">
                  Free plan • No card required
                </p>
              </div>
              <Link
                href="/projects/new"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shadow-[0_10px_26px_-6px_rgba(139,92,246,0.5)] hover:opacity-95 transition shrink-0"
              >
                <span>Create Free Bot</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}