import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimits, getClientIp, rateLimitResponse } from "@/lib/rate-limits";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ botId: string }> }
) {
  try {
    const ip = getClientIp(req);
    const rateLimit = await checkRateLimits([{ policy: "publicChatIp", key: `widget-msg:${ip}` }]);
    if (!rateLimit.success) {
      return rateLimitResponse(rateLimit.retryAfter, corsHeaders);
    }

    const { botId } = await params;
    const visitorId = req.nextUrl.searchParams.get("visitorId")?.trim() || "";
    const after = req.nextUrl.searchParams.get("after")?.trim() || "";

    if (!botId || !visitorId) {
      return NextResponse.json({ messages: [] }, { headers: corsHeaders });
    }

    const { data: conv } = await supabaseAdmin
      .from("conversations")
      .select("id")
      .eq("bot_id", botId)
      .eq("external_user_id", visitorId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!conv?.id) {
      return NextResponse.json({ messages: [] }, { headers: corsHeaders });
    }

    let query = supabaseAdmin
      .from("messages")
      .select("id, content, created_at")
      .eq("conversation_id", conv.id)
      .eq("role", "assistant")
      .order("created_at", { ascending: true })
      .limit(20);

    if (after) {
      query = query.gt("created_at", after);
    }

    const { data: rows } = await query;
    return NextResponse.json({ messages: rows || [] }, { headers: corsHeaders });
  } catch {
    return NextResponse.json({ messages: [] }, { headers: corsHeaders });
  }
}