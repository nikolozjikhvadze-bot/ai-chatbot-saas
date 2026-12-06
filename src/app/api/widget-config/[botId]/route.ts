import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ botId: string }> },
) {
  const { botId } = await params;

  const { data: bot } = await supabaseAdmin
    .from("bots")
    .select("name, welcome_message, widget_config")
    .eq("id", botId)
    .maybeSingle();

  const cfg = (bot?.widget_config || {}) as Record<string, any>;

  return NextResponse.json(
    {
      botName: cfg.botName || bot?.name || "AI Assistant",
      welcomeMessage:
        bot?.welcome_message ||
        cfg.welcomeMessage ||
        "Hello! How can I help you today?",
      primaryColor: cfg.primaryColor || "#7c3aed",
      theme: cfg.theme === "light" ? "light" : "dark",
      launcherIcon: cfg.launcherIcon || "💬",
      launcherShape: cfg.launcherShape || "circle",
      position: cfg.position === "bottom-left" ? "bottom-left" : "bottom-right",
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      },
    },
  );
}