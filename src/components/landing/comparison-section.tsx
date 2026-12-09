'use client';

import { Check, X } from 'lucide-react';

const ROWS = [
  {
    feature: 'Monthly Cost',
    yourbot: '$29 / mo',
    hiring: '$800 – $2,500 / mo',
    livechat: '$50+ / mo + Agents',
  },
  {
    feature: '24/7 Instant Replies (<1s)',
    yourbot: true,
    hiring: false,
    livechat: false,
  },
  {
    feature: 'Setup Time',
    yourbot: '2 Minutes (1 Script)',
    hiring: '2–4 Weeks Training',
    livechat: 'Hours of Config',
  },
  {
    feature: 'Telegram Instant Lead Alerts',
    yourbot: true,
    hiring: false,
    livechat: false,
  },
  {
    feature: 'Web + Mobile App (WebView / API)',
    yourbot: true,
    hiring: false,
    livechat: 'Paid Add-on',
  },
  {
    feature: 'Multilingual (Georgian, English, 50+)',
    yourbot: true,
    hiring: '1–2 Languages',
    livechat: 'Manual',
  },
];

function renderCell(val: string | boolean, highlight = false) {
  if (val === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-500/15 text-red-400">
        <X className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className={`text-xs sm:text-sm ${highlight ? 'font-semibold text-white' : 'text-white/60'}`}>
      {val}
    </span>
  );
}

export default function ComparisonSection() {
  return (
    <section className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-block rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300">
          Why YourBot
        </span>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          YourBot vs Hiring Support Staff
        </h2>
        <p className="mt-2 text-sm text-white/60">
          Get 24/7 coverage, instant lead capture, and multilingual replies at a fraction of the cost.
        </p>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
        <table className="w-full min-w-[600px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
              <th className="py-4 px-5">Feature</th>
              <th className="py-4 px-5 bg-violet-600/15 text-violet-200 font-semibold">
                YourBot AI
              </th>
              <th className="py-4 px-5">Human Support</th>
              <th className="py-4 px-5">Traditional Live Chat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-white/[0.02] transition">
                <td className="py-4 px-5 text-xs sm:text-sm font-medium text-white/85">
                  {row.feature}
                </td>
                <td className="py-4 px-5 bg-violet-600/10">
                  {renderCell(row.yourbot, true)}
                </td>
                <td className="py-4 px-5">{renderCell(row.hiring)}</td>
                <td className="py-4 px-5">{renderCell(row.livechat)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}