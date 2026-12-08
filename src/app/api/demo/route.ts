import { NextRequest, NextResponse } from "next/server";
import { getGemini, withModelFallback, isQuotaError } from "@/lib/gemini";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 30;

function extractReadableText(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDescMatch = html.match(
    /<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i
  );

  const title = titleMatch?.[1]?.replace(/\s+/g, " ").trim() || "Your Website";
  const desc = metaDescMatch?.[1]?.replace(/\s+/g, " ").trim() || "";

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const text = `${title ? `Title: ${title}\n` : ""}${desc ? `Description: ${desc}\n` : ""}\n${cleaned}`
    .trim()
    .slice(0, 12000);

  return { title, text };
}

function isSafePublicUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.endsWith(".local")
    ) {
      return null;
    }
    return u;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateLimit = await checkRateLimits([{ policy: "relayIp", key: `demo:${ip}` }]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    if (body.action === "analyze") {
      const parsedUrl = isSafePublicUrl(String(body.url || "").trim());
      if (!parsedUrl) {
        return NextResponse.json(
          { error: "Please enter a valid public website URL (e.g. https://example.com)." },
          { status: 400 }
        );
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);

      try {
        const res = await fetch(parsedUrl.toString(), {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; YourBotDemo/1.0)" },
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) {
          return NextResponse.json(
            { error: "Could not read that website. Try another public URL." },
            { status: 422 }
          );
        }

        const html = await res.text();
        const { title, text } = extractReadableText(html);

        if (text.length < 40) {
          return NextResponse.json(
            { error: "Not enough readable text found on that page." },
            { status: 422 }
          );
        }

        return NextResponse.json({
          success: true,
          siteTitle: title.slice(0, 60),
          siteUrl: parsedUrl.hostname,
          siteContext: text,
        });
      } catch {
        clearTimeout(timeout);
        return NextResponse.json(
          { error: "Website took too long to respond or blocked access." },
          { status: 422 }
        );
      }
    }

    if (body.action === "chat") {
      const message = String(body.message || "").trim().slice(0, 1000);
      const siteContext = String(body.siteContext || "").trim().slice(0, 12000);
      const siteTitle = String(body.siteTitle || "This Website").slice(0, 80);
      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

      if (!message || !siteContext) {
        return NextResponse.json({ error: "Missing message or site context." }, { status: 400 });
      }

      const systemInstruction = `You are a helpful, concise 24/7 AI customer assistant for "${siteTitle}".
Answer strictly based on the extracted website content below. If something is not mentioned on the site, politely say so without inventing facts.
CRITICAL LANGUAGE RULE: Reply ONLY in the exact same language as the user's latest message.

Website Content:
${siteContext}`;

      const ai = getGemini();
      const response = await withModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: [
            ...history.map((h: any) => ({
              role: h.role === "assistant" ? ("model" as const) : ("user" as const),
              parts: [{ text: String(h.content || "").slice(0, 1000) }],
            })),
            { role: "user" as const, parts: [{ text: message }] },
          ],
          config: { systemInstruction },
        })
      );

      const reply = response.text?.trim() || "Sorry, I couldn't generate a reply.";
      return NextResponse.json({ reply });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err: any) {
    console.error("[demo] error:", err);
    if (isQuotaError(err)) {
      return NextResponse.json({ error: "Demo is temporarily busy. Try again in a moment." }, { status: 429 });
    }
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}