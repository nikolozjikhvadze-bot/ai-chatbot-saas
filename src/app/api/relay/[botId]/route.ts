import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getGemini, withModelFallback, isQuotaError } from "@/lib/gemini";
import { retrieveContext, formatContextForPrompt } from "@/core/retrieval";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 30;

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const MONTHLY_MESSAGE_LIMITS: Record<string, number> = {
  free: 50,
  starter: 1000,
  pro: 5000,
  scale: 20000,
};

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
  const { botId } = await params;
  const appOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL || "https://yourbot.site");
  const isLocalhost = isDevLocalhost(origin);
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
  const [json, rateLimit] = await Promise.all([
    req.json().catch(() => null),
    checkRateLimits([
      { policy: "relayIp", key: ip },
      { policy: "relayClient", key: `${botId}:${ip}` },
      { policy: "relayBot", key: botId },
    ]),
  ]);

  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter, corsHeaders(origin));

  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid request body" },
      { status: 400, headers: corsHeaders(origin) },
    );
  }
  const { message, history, visitorId } = parsed.data;

  const { data: bot, error: botError } = await supabaseAdmin
    .from("bots")
    .select("id, name, owner_id, is_active, system_prompt, allowed_origin, telegram_chat_id")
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

  if (bot.owner_id) {
    const [{ data: owner }, { data: ownerBots }] = await Promise.all([
      supabaseAdmin.from("users").select("is_paid, plan").eq("id", bot.owner_id).maybeSingle(),
      supabaseAdmin.from("bots").select("id").eq("owner_id", bot.owner_id),
    ]);

    const rawPlan = (owner?.plan || "free").toLowerCase();
    const isFreePlan = !owner?.is_paid && rawPlan === "free";

    if (owner && !owner.is_paid && !isFreePlan) {
      return NextResponse.json(
        { error: "Subscription is inactive." },
        { status: 403, headers: corsHeaders(origin) },
      );
    }

    const effectivePlan = owner?.is_paid ? rawPlan : "free";
    const monthlyLimit = MONTHLY_MESSAGE_LIMITS[effectivePlan] ?? 50;
    const ownerBotIds = (ownerBots || []).map((b) => b.id);

    if (ownerBotIds.length > 0) {
      const now = new Date();
      const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
      const { count } = await supabaseAdmin
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("bot_id", ownerBotIds)
        .eq("role", "assistant")
        .gte("created_at", monthStart);

      if ((count || 0) >= monthlyLimit) {
        return NextResponse.json(
          {
            limitReached: true,
            error: `Monthly message limit (${monthlyLimit.toLocaleString()}) reached. Please upgrade your plan.`,
          },
          { status: 429, headers: corsHeaders(origin) },
        );
      }
    }
  }

  const appOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL || "https://yourbot.site");
  const isLocalhost = isDevLocalhost(origin);
  const isAppOrigin = Boolean(appOrigin && origin === appOrigin);
  const apiKey = req.headers.get("x-api-key");
  const isValidMobileKey = safeCompareKeys(apiKey, getMobileApiKey(botId));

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

    if (allowedDomains.length > 0 && reqHost && !allowedDomains.includes(reqHost)) {
      return NextResponse.json(
        { error: "This bot is not authorized for this domain." },
        { status: 403, headers: corsHeaders(origin) },
      );
    }

    if (allowedDomains.length === 0) {
      if (bot.allowed_origin && bot.allowed_origin !== origin) {
        return NextResponse.json(
          { error: "This bot is not authorized for this domain." },
          { status: 403, headers: corsHeaders(origin) },
        );
      } else if (origin && !bot.allowed_origin) {
        await supabaseAdmin.from("bots").update({ allowed_origin: origin }).eq("id", botId);
      }
    }
  }

  const ua = req.headers.get("user-agent") || "";
  const visitorKey =
    visitorId?.trim() ||
    crypto.createHash("sha256").update(`${botId}:${ip}:${ua}`).digest("hex").slice(0, 24);

  const { data: existingConv } = await supabaseAdmin
    .from("conversations")
    .select("id, human_mode_until")
    .eq("bot_id", botId)
    .eq("external_user_id", visitorKey)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Check if human operator took over via Telegram
  const isHumanMode =
    Boolean(existingConv?.human_mode_until) &&
    new Date(existingConv!.human_mode_until).getTime() > Date.now();

  if (isHumanMode && existingConv?.id) {
    await Promise.all([
      supabaseAdmin.from("messages").insert({
        conversation_id: existingConv.id,
        bot_id: botId,
        role: "user",
        content: message,
      }),
      supabaseAdmin
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", existingConv.id),
    ]);

    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    if (tgToken && bot.telegram_chat_id) {
      try {
        const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: bot.telegram_chat_id.trim(),
            text: `💬 Visitor (${bot.name || "YourBot"}):\n${message}\n\n↩️ Reply to this message to respond live.`,
          }),
        });
        const tgData = await tgRes.json().catch(() => null);
        if (tgData?.ok && tgData?.result?.message_id) {
          await supabaseAdmin.from("telegram_message_links").insert({
            telegram_message_id: tgData.result.message_id,
            chat_id: bot.telegram_chat_id.trim(),
            conversation_id: existingConv.id,
            bot_id: botId,
          });
        }
      } catch {
        // non-fatal
      }
    }

    return NextResponse.json({ reply: "", humanMode: true }, { headers: corsHeaders(origin) });
  }

  try {
    const isShortGreeting = /^(hi|hello|hey|hola|გამარჯობა|სალამი)[!?. ]*$/i.test(message.trim());
    const chunks = isShortGreeting
      ? []
      : await retrieveContext(message, { botId }, supabaseAdmin);
    const contextBlock = formatContextForPrompt(chunks);

    const systemInstruction = [
      "You are a helpful, friendly, concise AI customer assistant.",
      bot.system_prompt ? `\nBusiness instructions & knowledge:\n${bot.system_prompt}` : "",
      contextBlock ? `\n\nRelevant knowledge base context:\n${contextBlock}` : "",
      "\n\nUNANSWERED TRACKING RULE: If the user asks a specific question about this business (such as prices, hours, services, policies, or locations) that is NOT covered in the instructions or knowledge base, politely state that you do not have that exact detail yet and append [UNANSWERED] at the very end of your response. Do NOT append [UNANSWERED] for greetings or small talk.",
      "\n\nCRITICAL LANGUAGE RULE: Reply ONLY in the exact same language as the user's latest message. If the user wrote in English (e.g. 'hello'), you MUST reply in English. Never reply in Georgian unless the user wrote in Georgian.",
    ].join("");

    const ai = getGemini();
    const response = await withModelFallback((model) =>
      ai.models.generateContent({
        model,
        contents: [
          ...history.map((h) => ({
            role: (h.role === "assistant" ? "model" : "user") as "user" | "model",
            parts: [{ text: h.content }],
          })),
          { role: "user" as const, parts: [{ text: message }] },
        ],
        config: {
          systemInstruction,
        },
      })
    );

    const rawReply = response.text?.trim();

    if (!rawReply) {
      return NextResponse.json(
        { error: "Empty response from model." },
        { status: 502, headers: corsHeaders(origin) },
      );
    }

    const isUnanswered = rawReply.includes("[UNANSWERED]");
    const reply = rawReply.replace(/\[UNANSWERED\]/g, "").trim();

    if (isUnanswered && !isShortGreeting) {
      supabaseAdmin
        .from("unanswered_questions")
        .insert({ bot_id: botId, question: message.slice(0, 1000), status: "pending" })
        .then(() => {});
    }

    try {
      let conversationId = existingConv?.id;

      if (conversationId) {
        await supabaseAdmin
          .from("conversations")
          .update({ last_message_at: new Date().toISOString() })
          .eq("id", conversationId);
      } else {
        const { data: newConv } = await supabaseAdmin
          .from("conversations")
          .insert({
            bot_id: botId,
            external_user_id: visitorKey,
            last_message_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        conversationId = newConv?.id;
      }

      if (conversationId) {
        await supabaseAdmin.from("messages").insert([
          { conversation_id: conversationId, bot_id: botId, role: "user", content: message },
          { conversation_id: conversationId, bot_id: botId, role: "assistant", content: reply },
        ]);
      }
    } catch (logErr) {
      console.error("[relay] analytics log error:", logErr);
    }

    return NextResponse.json({ reply }, { headers: corsHeaders(origin) });
  } catch (err: any) {
    console.error("[relay] unexpected error", err);
    const msg = String(err?.message || "");
    if (isQuotaError(err) || msg.includes("503") || msg.includes("UNAVAILABLE")) {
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
}