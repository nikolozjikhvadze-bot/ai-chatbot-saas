import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { CHAT_MODEL } from "@/lib/gemini";
import { retrieveContext, formatContextForPrompt } from "@/core/retrieval";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 30;

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const MONTHLY_MESSAGE_LIMITS: Record<string, number> = {
  starter: 1000,
  pro: 5000,
  scale: 20000,
};

function getMobileApiKey(botId: string): string {
  const secret = process.env.MOBILE_API_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return crypto.createHmac("sha256", secret).update(botId).digest("hex").slice(0, 32);
}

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
    "Access-Control-Allow-Headers": "Content-Type, x-api-key",
    Vary: "Origin",
  };
}

export async function OPTIONS(
  req: NextRequest,
  { params }: { params: Promise<{ botId: string }> },
) {
  const origin = normalizeOrigin(req.headers.get("origin"));
  const rateLimit = await checkRateLimits([
    { policy: "preflight", key: getClientIp(req) },
  ]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter, corsHeaders(origin));

  const { botId } = await params;
  const appOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL || "https://yourbot.site");
  const isLocalhost = origin?.includes("localhost") || origin?.includes("127.0.0.1");
  const isAppOrigin = Boolean(appOrigin && origin === appOrigin);

  if (z.string().uuid().safeParse(botId).success && !isLocalhost && !isAppOrigin) {
    const { data: bot } = await supabaseAdmin
      .from("bots")
      .select("allowed_origin")
      .eq("id", botId)
      .maybeSingle();

    if (bot?.allowed_origin && bot.allowed_origin !== origin) {
      return new NextResponse(null, { status: 403 });
    }
  }

  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}

const Body = z.object({
  message: z.string().min(1).max(4000),
  visitorId: z.string().max(200).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .max(20)
    .default([]),
}).superRefine((body, context) => {
  const totalChars = body.message.length + body.history.reduce(
    (total, entry) => total + entry.content.length,
    0,
  );
  if (totalChars > 20_000) {
    context.addIssue({ code: "custom", message: "conversation is too long", path: ["history"] });
  }
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ botId: string }> },
) {
  const origin = normalizeOrigin(req.headers.get("origin"));
  const { botId } = await params;

  if (!botId || typeof botId !== "string") {
    return NextResponse.json(
      { error: "invalid bot id" },
      { status: 400, headers: corsHeaders(origin) },
    );
  }
  const ip = getClientIp(req);
  const ipLimit = await checkRateLimits([
    { policy: "relayIp", key: ip },
  ]);
  if (!ipLimit.success) return rateLimitResponse(ipLimit.retryAfter, corsHeaders(origin));

  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid request body" },
      { status: 400, headers: corsHeaders(origin) },
    );
  }
  const { message, history, visitorId } = parsed.data;

  const rateLimit = await checkRateLimits([
    { policy: "relayClient", key: `${botId}:${ip}` },
    { policy: "relayBot", key: botId },
  ]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter, corsHeaders(origin));

  const { data: bot, error: botError } = await supabaseAdmin
    .from("bots")
    .select("id, owner_id, is_active, system_prompt, allowed_origin")
    .eq("id", botId)
    .maybeSingle();

  if (botError || !bot) {
    return NextResponse.json(
      { error: "bot not found" },
      { status: 404, headers: corsHeaders(origin) },
    );
  }
  if (!bot.is_active) {
    return NextResponse.json(
      { error: "This bot is temporarily unavailable." },
      { status: 403, headers: corsHeaders(origin) },
    );
  }

  // 📊 თვიური მესიჯების ლიმიტის შემოწმება გეგმის მიხედვით
  if (bot.owner_id) {
    const { data: owner } = await supabaseAdmin
      .from("users")
      .select("is_paid, plan")
      .eq("id", bot.owner_id)
      .maybeSingle();

    if (owner && !owner.is_paid) {
      return NextResponse.json(
        { error: "Subscription is inactive." },
        { status: 403, headers: corsHeaders(origin) },
      );
    }

    const plan = (owner?.plan || "starter").toLowerCase();
    const monthlyLimit = MONTHLY_MESSAGE_LIMITS[plan] ?? 1000;

    const { data: ownerBots } = await supabaseAdmin
      .from("bots")
      .select("id")
      .eq("owner_id", bot.owner_id);

    const ownerBotIds = (ownerBots || []).map((b) => b.id);

    if (ownerBotIds.length > 0) {
      const now = new Date();
      const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();

      const { count } = await supabaseAdmin
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("bot_id", ownerBotIds)
        .eq("role", "user")
        .gte("created_at", monthStart);

      if ((count || 0) >= monthlyLimit) {
        return NextResponse.json(
          { error: `Monthly message limit (${monthlyLimit.toLocaleString()}) reached. Please upgrade your plan.` },
          { status: 429, headers: corsHeaders(origin) },
        );
      }
    }
  }

  const appOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL || "https://yourbot.site");
  const isLocalhost = origin?.includes("localhost") || origin?.includes("127.0.0.1");
  const isAppOrigin = Boolean(appOrigin && origin === appOrigin);
  const apiKey = req.headers.get("x-api-key");
  const isValidMobileKey = Boolean(apiKey && apiKey === getMobileApiKey(botId));

  if (!isLocalhost && !isAppOrigin && !isValidMobileKey) {
    if (bot.allowed_origin && bot.allowed_origin !== origin) {
      console.warn(`[relay] origin mismatch for bot ${botId}: expected ${bot.allowed_origin}, got ${origin}`);
      return NextResponse.json(
        { error: "This bot is not authorized for this domain." },
        { status: 403, headers: corsHeaders(origin) },
      );
    } else if (origin && !bot.allowed_origin) {
      await supabaseAdmin.from("bots").update({ allowed_origin: origin }).eq("id", botId);
    }
  }

  try {
    const chunks = await retrieveContext(message, { botId }, supabaseAdmin);
    const contextBlock = formatContextForPrompt(chunks);

    const systemInstruction = [
      bot.system_prompt || "You are a helpful AI assistant.",
      "\n\nLANGUAGE RULE: Always reply in the EXACT same language as the user's latest message (for example, if the user writes in English, reply in English; if in Georgian, reply in Georgian; if in Spanish, reply in Spanish).",
      contextBlock
        ? `\n\nRelevant context from the knowledge base (use this information to answer when relevant):\n\n${contextBlock}`
        : "",
    ].join("");

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${CHAT_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            ...history.map((h) => ({
              role: h.role === "assistant" ? "model" : "user",
              parts: [{ text: h.content }],
            })),
            { role: "user", parts: [{ text: message }] },
          ],
        }),
      },
    );

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text().catch(() => "");
      console.error("[relay] Gemini API error", geminiRes.status, errBody);

      if (geminiRes.status === 429) {
        return NextResponse.json(
          { error: "Service is temporarily busy. Please try again shortly." },
          { status: 503, headers: corsHeaders(origin) },
        );
      }
      return NextResponse.json(
        { error: "Failed to generate response." },
        { status: 502, headers: corsHeaders(origin) },
      );
    }

    const data = await geminiRes.json();
    const reply: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return NextResponse.json(
        { error: "Empty response from model." },
        { status: 502, headers: corsHeaders(origin) },
      );
    }

    try {
      const ua = req.headers.get("user-agent") || "";
      const visitorKey =
        visitorId?.trim() ||
        crypto.createHash("sha256").update(`${botId}:${ip}:${ua}`).digest("hex").slice(0, 24);

      const { data: existingConv } = await supabaseAdmin
        .from("conversations")
        .select("id")
        .eq("bot_id", botId)
        .eq("external_user_id", visitorKey)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let conversationId = existingConv?.id;

      if (conversationId) {
        await supabaseAdmin
          .from("conversations")
          .update({ last_message_at: new Date().toISOString() })
          .eq("id", conversationId);
      } else {
        const { data: newConv, error: convErr } = await supabaseAdmin
          .from("conversations")
          .insert({
            bot_id: botId,
            external_user_id: visitorKey,
            last_message_at: new Date().toISOString(),
          })
          .select("id")
          .single();

        if (convErr) console.error("[relay] conversation insert error:", convErr.message);
        conversationId = newConv?.id;
      }

      if (conversationId) {
        const { error: msgErr } = await supabaseAdmin.from("messages").insert([
          { conversation_id: conversationId, bot_id: botId, role: "user", content: message },
          { conversation_id: conversationId, bot_id: botId, role: "assistant", content: reply },
        ]);
        if (msgErr) console.error("[relay] messages insert error:", msgErr.message);
      }
    } catch (logErr) {
      console.error("[relay] analytics log error:", logErr);
    }

    return NextResponse.json({ reply }, { headers: corsHeaders(origin) });
  } catch (err) {
    console.error("[relay] unexpected error", err);
    return NextResponse.json(
      { error: "Server error." },
      { status: 500, headers: corsHeaders(origin) },
    );
  }
}