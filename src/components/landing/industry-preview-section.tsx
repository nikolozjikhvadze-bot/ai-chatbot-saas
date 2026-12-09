'use client';

import { useState } from 'react';
import { Hotel, ShoppingBag, Smartphone, Send, BellRing } from 'lucide-react';

type IndustryKey = 'hotels' | 'ecommerce' | 'mobile';

const SCENARIOS: Record<
  IndustryKey,
  {
    label: string;
    botName: string;
    userMsg: string;
    botReply: string;
    telegramLead: string;
    telegramMeta: string;
  }
> = {
  hotels: {
    label: 'Hotels & Stays',
    botName: 'Boutique Hotel AI',
    userMsg: 'Do you have a Deluxe room with balcony available this Friday? And is airport transfer included?',
    botReply:
      'Yes! Our Deluxe Balcony Room is available this Friday ($140/night, breakfast included). Private airport transfer is $25. Would you like me to reserve it for you?',
    telegramLead: 'New Hotel Booking Inquiry • Deluxe Room (Friday)',
    telegramMeta: 'Guest: +995 599 12 34 56 • Sent 0.4s ago',
  },
  ecommerce: {
    label: 'E-Commerce',
    botName: 'Store Concierge AI',
    userMsg: 'How long is delivery to Tbilisi and can I exchange sizes if it does not fit?',
    botReply:
      'Same-day delivery in Tbilisi for orders before 3 PM, and free 14-day size exchanges. Want me to check stock for your size?',
    telegramLead: 'High-Intent Buyer • Size M Jacket Inquiry',
    telegramMeta: 'Email: buyer@example.com • Cart Value: $120',
  },
  mobile: {
    label: 'Mobile Apps',
    botName: 'In-App Support AI',
    userMsg: 'My iCloud sync is paused after updating to iOS 19. How do I re-enable it?',
    botReply:
      'Go to Settings → Sync → Toggle "Background Refresh" ON and tap "Sync Now". Your local data is safe and will merge automatically.',
    telegramLead: 'In-App Ticket Resolved Automatically (0.4s)',
    telegramMeta: 'Platform: iOS WebView • Zero Support Email Needed',
  },
};

export default function IndustryPreviewSection() {
  const [active, setActive] = useState<IndustryKey>('hotels');
  const current = SCENARIOS[active];

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-block rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-medium text-fuchsia-300">
          See It In Action
        </span>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Tailored to Your Exact Business
        </h2>
        <p className="mt-2 text-sm text-white/60">
          Switch industries to see how YourBot answers customers and forwards leads to your Telegram.
        </p>
      </div>

      {/* Industry Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-8">
        <button
          type="button"
          onClick={() => setActive('hotels')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            active === 'hotels'
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25'
              : 'border border-white/10 bg-white/[0.03] text-white/60 hover:text-white'
          }`}
        >
          <Hotel className="h-4 w-4" />
          <span>Hotels</span>
        </button>

        <button
          type="button"
          onClick={() => setActive('ecommerce')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            active === 'ecommerce'
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25'
              : 'border border-white/10 bg-white/[0.03] text-white/60 hover:text-white'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>E-Commerce</span>
        </button>

        <button
          type="button"
          onClick={() => setActive('mobile')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            active === 'mobile'
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25'
              : 'border border-white/10 bg-white/[0.03] text-white/60 hover:text-white'
          }`}
        >
          <Smartphone className="h-4 w-4" />
          <span>Mobile Apps</span>
        </button>
      </div>

      {/* Preview Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-5 items-stretch">
        {/* Chat Simulation */}
        <div className="md:col-span-3 rounded-3xl border border-white/10 bg-[#0d0c14] overflow-hidden shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-violet-600/30 to-fuchsia-600/20 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-semibold text-white">{current.botName}</span>
            </div>
            <span className="text-[11px] text-white/60">24/7 Active</span>
          </div>

          <div className="p-5 space-y-4 flex-1">
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-xs sm:text-sm text-white leading-relaxed">
              {current.userMsg}
            </div>
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white/10 border border-white/10 px-4 py-3 text-xs sm:text-sm text-white/90 leading-relaxed">
              {current.botReply}
            </div>
          </div>
        </div>

        {/* Telegram Notification Card */}
        <div className="md:col-span-2 rounded-3xl border border-emerald-500/25 bg-emerald-500/[0.04] p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
              <BellRing className="h-3.5 w-3.5" />
              <span>Instant Telegram Alert</span>
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {current.telegramLead}
            </h3>
            <p className="mt-2 text-xs text-white/60 leading-relaxed">
              {current.telegramMeta}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-emerald-300/90 border-t border-white/10 pt-4">
            <Send className="h-3.5 w-3.5" />
            <span>Forwarded automatically via YourBot</span>
          </div>
        </div>
      </div>
    </section>
  );
}