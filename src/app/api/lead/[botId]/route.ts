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

function corsHeaders(allowedOrigin: string | null): HeadersInit {
  return {
    "Access-Control-Allow-Origin": allowedOrigin ?? "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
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