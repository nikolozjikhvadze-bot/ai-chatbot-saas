import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const botId = typeof body?.botId === "string" ? body.botId.trim() : "";
    const rawDomain = typeof body?.domain === "string" ? body.domain.trim().toLowerCase() : "";

    if (!botId) {
      return NextResponse.json({ ok: false }, { status: 400, headers: corsHeaders });
    }

    // Ignore local dev & own dashboard previews so live install status stays accurate
    const cleanDomain = rawDomain.replace(/^www\./, "");
    if (
      !cleanDomain ||
      cleanDomain === "localhost" ||
      cleanDomain === "127.0.0.1" ||
      cleanDomain === "yourbot.site" ||
      cleanDomain.endsWith(".yourbot.site")
    ) {
      return NextResponse.json({ ok: true, ignored: true }, { headers: corsHeaders });
    }

    await supabaseAdmin
      .from("projects")
      .update({
        installed_at: new Date().toISOString(),
        installed_domain: cleanDomain,
      })
      .eq("bot_id", botId);

    return NextResponse.json({ ok: true }, { headers: corsHeaders });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500, headers: corsHeaders });
  }
}