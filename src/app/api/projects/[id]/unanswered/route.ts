import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: questions } = await supabaseAdmin
    .from("unanswered_questions")
    .select("id, question, created_at")
    .eq("bot_id", project.bot_id)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(30);

  return NextResponse.json({ questions: questions || [] });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const questionId = String(body?.questionId || "");
  const answer = String(body?.answer || "").trim().slice(0, 1000);

  if (!questionId || !answer) {
    return NextResponse.json({ error: "Answer is required" }, { status: 400 });
  }

  const { data: project } = await supabaseAdmin
    .from("projects")
    .select("id, bot_id, system_prompt")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: qRow } = await supabaseAdmin
    .from("unanswered_questions")
    .select("id, question")
    .eq("id", questionId)
    .eq("bot_id", project.bot_id)
    .maybeSingle();

  if (!qRow) return NextResponse.json({ error: "Question not found" }, { status: 404 });

  const updatedPrompt = `${project.system_prompt || ""}\n\nQ: ${qRow.question}\nA: ${answer}`.trim();
  if (updatedPrompt.length > 4000) {
    return NextResponse.json(
      { error: "System prompt limit reached (4000 characters). Please shorten it in settings first." },
      { status: 400 }
    );
  }

  await Promise.all([
    supabaseAdmin
      .from("projects")
      .update({ system_prompt: updatedPrompt })
      .eq("id", project.id),
    supabaseAdmin
      .from("bots")
      .update({ system_prompt: updatedPrompt })
      .eq("id", project.bot_id),
    supabaseAdmin
      .from("unanswered_questions")
      .update({ answer, status: "resolved" })
      .eq("id", qRow.id),
  ]);

  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const questionId = String(body?.questionId || "");

  const { data: project } = await supabaseAdmin
    .from("projects")
    .select("bot_id")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await supabaseAdmin
    .from("unanswered_questions")
    .update({ status: "ignored" })
    .eq("id", questionId)
    .eq("bot_id", project.bot_id);

  return NextResponse.json({ success: true });
}