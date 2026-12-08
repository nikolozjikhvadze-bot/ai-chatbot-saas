import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { data: project } = await supabaseAdmin
    .from("projects")
    .select("bot_id")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project?.bot_id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const [{ data: bot }, { data: leads }] = await Promise.all([
    supabaseAdmin.from("bots").select("telegram_chat_id").eq("id", project.bot_id).maybeSingle(),
    supabaseAdmin
      .from("conversations")
      .select("id, contact, last_message_at")
      .eq("bot_id", project.bot_id)
      .not("contact", "is", null)
      .order("last_message_at", { ascending: false })
      .limit(30),
  ]);

  return NextResponse.json({
    telegramChatId: bot?.telegram_chat_id || "",
    leads: (leads || []).map((l) => ({
      id: l.id,
      ...(l.contact as Record<string, any>),
      lastMessageAt: l.last_message_at,
    })),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const chatId = String(body?.telegramChatId || "").trim();
  const sendTest = Boolean(body?.sendTest);

  const { data: project } = await supabaseAdmin
    .from("projects")
    .select("bot_id, title")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project?.bot_id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  await supabaseAdmin
    .from("bots")
    .update({ telegram_chat_id: chatId || null })
    .eq("id", project.bot_id);

  if (sendTest && chatId) {
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!tgToken) {
      return NextResponse.json(
        { error: "TELEGRAM_BOT_TOKEN is not configured on the server." },
        { status: 500 },
      );
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ YourBot connected! You will now receive instant lead alerts for "${project.title}" here.`,
      }),
    });

    if (!tgRes.ok) {
      return NextResponse.json(
        { error: "Saved, but Telegram rejected this Chat ID. Make sure you pressed Start on the bot first." },
        { status: 400 },
      );
    }
  }

  return NextResponse.json({ success: true });
}