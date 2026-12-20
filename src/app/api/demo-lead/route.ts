import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 10;

const DemoLeadBody = z.object({
  email: z.string().trim().email().max(200),
  website: z.string().trim().max(300).optional().default(""),
  source: z.string().trim().max(50).optional().default("live_demo"),
  company_hp: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateLimit = await checkRateLimits([{ policy: "relayIp", key: `demo-lead:${ip}` }]);
  if (!rateLimit.success) {
    return rateLimitResponse(rateLimit.retryAfter);
  }

  const json = await req.json().catch(() => null);
  const parsed = DemoLeadBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const { email, website, source, company_hp } = parsed.data;

  // Honeypot triggered: pretend success so bots move on
  if (company_hp) {
    return NextResponse.json({ success: true });
  }

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.DEMO_LEAD_TELEGRAM_CHAT_ID?.trim();

  if (!tgToken || !chatId) {
    console.error("[demo-lead] Missing TELEGRAM_BOT_TOKEN or DEMO_LEAD_TELEGRAM_CHAT_ID");
    return NextResponse.json(
      { error: "Could not send right now. Please try again." },
      { status: 500 },
    );
  }

  const text = [
    "🔥 New Live Demo Lead (yourbot.site)",
    "",
    `📧 Email: ${email}`,
    website ? `🌐 Website: ${website}` : "",
    `📍 Source: ${source}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    if (!tgRes.ok) {
      console.error("[demo-lead] Telegram API error:", await tgRes.text());
      return NextResponse.json(
        { error: "Could not send right now. Please try again." },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("[demo-lead] Telegram fetch error:", err);
    return NextResponse.json(
      { error: "Could not send right now. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true });
}