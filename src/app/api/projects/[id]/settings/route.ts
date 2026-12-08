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

  const { data: bot } = await supabaseAdmin
    .from("bots")
    .select("welcome_message, system_prompt, widget_config, is_active")
    .eq("id", project.bot_id)
    .maybeSingle();

  return NextResponse.json({
    welcomeMessage: bot?.welcome_message || "Hello! How can I help you today?",
    systemPrompt: bot?.system_prompt || "",
    isActive: bot?.is_active ?? true,
    widgetConfig: bot?.widget_config || {},
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data: project } = await supabaseAdmin
    .from("projects")
    .select("bot_id")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project?.bot_id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const widgetConfig = {
    botName: String(body.botName || "AI Assistant").trim().slice(0, 60),
    primaryColor: String(body.primaryColor || "#7c3aed").trim().slice(0, 20),
    theme: body.theme === "light" ? "light" : "dark",
    launcherIcon: String(body.launcherIcon || "💬").trim().slice(0, 8),
    launcherShape: ["circle", "rounded", "pill"].includes(body.launcherShape)
      ? body.launcherShape
      : "circle",
    position: body.position === "bottom-left" ? "bottom-left" : "bottom-right",
  };

  const { error } = await supabaseAdmin
    .from("bots")
    .update({
      welcome_message: String(body.welcomeMessage || "Hello! How can I help you today?").trim().slice(0, 300),
      system_prompt: String(body.systemPrompt || "").trim().slice(0, 6000),
      is_active: Boolean(body.isActive),
      widget_config: widgetConfig,
      updated_at: new Date().toISOString(),
    })
    .eq("id", project.bot_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}