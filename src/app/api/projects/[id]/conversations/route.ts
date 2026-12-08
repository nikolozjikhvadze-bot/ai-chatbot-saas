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

  const { data: conversations, error } = await supabaseAdmin
    .from("conversations")
    .select("id, external_user_id, contact, last_message_at, created_at")
    .eq("bot_id", project.bot_id)
    .order("last_message_at", { ascending: false })
    .limit(25);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const convIds = (conversations || []).map((c) => c.id);
  let messagesByConv: Record<string, { id: string; role: string; content: string; created_at: string }[]> = {};

  if (convIds.length > 0) {
    const { data: msgs } = await supabaseAdmin
      .from("messages")
      .select("id, conversation_id, role, content, created_at")
      .in("conversation_id", convIds)
      .order("created_at", { ascending: true });

    for (const m of msgs || []) {
      if (!messagesByConv[m.conversation_id]) {
        messagesByConv[m.conversation_id] = [];
      }
      messagesByConv[m.conversation_id].push({
        id: m.id,
        role: m.role,
        content: m.content,
        created_at: m.created_at,
      });
    }
  }

  const items = (conversations || []).map((c) => ({
    id: c.id,
    visitorId: c.external_user_id,
    contact: c.contact,
    lastMessageAt: c.last_message_at || c.created_at,
    messages: messagesByConv[c.id] || [],
  }));

  return NextResponse.json({ conversations: items });
}