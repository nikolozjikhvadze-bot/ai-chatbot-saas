import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 15;

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

function normalizeOrigin(origin: string | null): string | null {
  if (!origin) return null;
  try {
    const u = new URL(origin);
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

function extractHostname(origin: string | null): string | null {
  if (!origin) return null;
  try {
    return new URL(origin).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

function isDevLocalhost(origin: string | null): boolean {
  if (process.env.NODE_ENV === "production" || !origin) return false;
  try {
    const u = new URL(origin);
    return u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

// Same derivation as /api/relay/[botId], so mobile SDK keys work for leads too.
function getMobileApiKey(botId: string): string {
  const secret = process.env.MOBILE_API_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return crypto.createHmac("sha256", secret).update(botId).digest("hex").slice(0, 32);
}

function safeCompareKeys(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function corsHeaders(allowedOrigin: string | null): HeadersInit {
  return {
    "Access-Control-Allow-Origin": allowedOrigin ?? "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-api-key",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: NextRequest) {
  const origin = normalizeOrigin(req.headers.get("origin"));
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}

const LeadBody = z.object({
  name: z.string().min(1).max(120),
  contact: z.string().min(3).max(200),
  note: z.string().max(1000).optional().default(""),
  visitorId: z.string().max(200).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ botId: string }> },
) {
  const origin = normalizeOrigin(req.headers.get("origin"));
  const { botId } = await params;

  const ip = getClientIp(req);
  const rateLimit = await checkRateLimits([{ policy: "relayIp", key: `lead:${ip}` }]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter, corsHeaders(origin));

  const json = await req.json().catch(() => null);
  const parsed = LeadBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter your name and phone or email." },
      { status: 400, headers: corsHeaders(origin) },
    );
  }

  const { name, contact, note, visitorId } = parsed.data;

  const { data: bot, error: botError } = await supabaseAdmin
    .from("bots")
    .select("id, name, is_active, allowed_origin, telegram_chat_id")
    .eq("id", botId)
    .maybeSingle();

  if (botError || !bot || !bot.is_active) {
    return NextResponse.json(
      { error: "Bot not found or inactive." },
      { status: 404, headers: corsHeaders(origin) },
    );
  }

  // Same origin policy as /api/relay/[botId]. Note: it does not bind a new origin
  // (only the chat relay does that), and Origin can be spoofed outside browsers.
  const appOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL || "https://yourbot.site");
  const isLocalhost = isDevLocalhost(origin);
  const isAppOrigin = Boolean(appOrigin && origin === appOrigin);
  const isValidMobileKey = safeCompareKeys(req.headers.get("x-api-key"), getMobileApiKey(botId));

  if (!isLocalhost && !isAppOrigin && !isValidMobileKey) {
    const { data: projectMeta } = await supabaseAdmin
      .from("projects")
      .select("allowed_domains")
      .eq("bot_id", botId)
      .maybeSingle();

    const allowedDomains: string[] = Array.isArray(projectMeta?.allowed_domains)
      ? projectMeta.allowed_domains
      : [];
    const reqHost = extractHostname(origin);
    const forbidden = () =>
      NextResponse.json(
        { error: "This bot is not authorized for this domain." },
        { status: 403, headers: corsHeaders(origin) },
      );

    if (allowedDomains.length > 0) {
      if (reqHost && !allowedDomains.includes(reqHost)) return forbidden();
    } else if (bot.allowed_origin && bot.allowed_origin !== origin) {
      return forbidden();
    }
  }

  const ua = req.headers.get("user-agent") || "";
  const visitorKey =
    visitorId?.trim() ||
    crypto.createHash("sha256").update(`${botId}:${ip}:${ua}`).digest("hex").slice(0, 24);

  const leadPayload = {
    name: name.trim(),
    contact: contact.trim(),
    note: note.trim(),
    captured_at: new Date().toISOString(),
  };

  try {
    const { data: existingConv } = await supabaseAdmin
      .from("conversations")
      .select("id")
      .eq("bot_id", botId)
      .eq("external_user_id", visitorKey)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingConv?.id) {
      await supabaseAdmin
        .from("conversations")
        .update({
          contact: leadPayload,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", existingConv.id);
    } else {
      await supabaseAdmin.from("conversations").insert({
        bot_id: botId,
        external_user_id: visitorKey,
        contact: leadPayload,
        last_message_at: new Date().toISOString(),
      });
    }
  } catch (dbErr) {
    console.error("[lead] Supabase save error:", dbErr);
  }

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  if (tgToken && bot.telegram_chat_id) {
    const text = [
      `🔥 New Lead from ${bot.name || "YourBot"}`,
      ``,
      `👤 Name: ${leadPayload.name}`,
      `📞 Contact: ${leadPayload.contact}`,
      leadPayload.note ? `💬 Note: ${leadPayload.note}` : "",
      `🌐 Source: ${origin || "Website Widget"}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: bot.telegram_chat_id.trim(),
          text,
        }),
      });
    } catch (tgErr) {
      console.error("[lead] Telegram send error:", tgErr);
    }
  }

  return NextResponse.json({ success: true }, { headers: corsHeaders(origin) });
}