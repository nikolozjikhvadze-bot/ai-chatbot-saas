import crypto from "crypto";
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
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { data: project, error: projErr } = await supabaseAdmin
    .from("projects")
    .select("id, bot_id")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (projErr || !project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const botId = project.bot_id;
  const secret = process.env.MOBILE_API_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const mobileApiKey = crypto.createHmac("sha256", secret).update(botId).digest("hex").slice(0, 32);

  const [{ data: conversations }, { data: userMessages }] = await Promise.all([
    supabaseAdmin
      .from("conversations")
      .select("external_user_id")
      .eq("bot_id", botId),
    supabaseAdmin
      .from("messages")
      .select("content, created_at")
      .eq("bot_id", botId)
      .eq("role", "user")
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);

  const uniqueUsers = new Set(
    (conversations || [])
      .map((c) => c.external_user_id)
      .filter(Boolean),
  ).size;

  const totalConversations = (conversations || []).length;
  const msgs = userMessages || [];
  const totalQuestions = msgs.length;

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const questionsLast7Days = msgs.filter(
    (m) => new Date(m.created_at).getTime() >= sevenDaysAgo,
  ).length;

  // Build 7-day daily activity breakdown
  const dayCounts = new Map<string, number>();
  const dailyActivity: { date: string; label: string; count: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const isoDate = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dayCounts.set(isoDate, 0);
    dailyActivity.push({ date: isoDate, label, count: 0 });
  }

  for (const m of msgs) {
    const isoDate = new Date(m.created_at).toISOString().slice(0, 10);
    if (dayCounts.has(isoDate)) {
      dayCounts.set(isoDate, (dayCounts.get(isoDate) || 0) + 1);
    }
  }

  for (const day of dailyActivity) {
    day.count = dayCounts.get(day.date) || 0;
  }

  const freqMap = new Map<
    string,
    { question: string; count: number; lastAskedAt: string }
  >();

  for (const m of msgs) {
    const raw = (m.content || "").trim();
    if (!raw) continue;
    const key = raw.toLowerCase().replace(/\s+/g, " ");
    const existing = freqMap.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      freqMap.set(key, {
        question: raw,
        count: 1,
        lastAskedAt: m.created_at,
      });
    }
  }

  const topQuestions = Array.from(freqMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const recentQuestions = msgs.slice(0, 15).map((m) => ({
    question: m.content,
    created_at: m.created_at,
  }));

  const avgQuestionsPerUser =
    uniqueUsers > 0 ? Number((totalQuestions / uniqueUsers).toFixed(1)) : 0;

  return NextResponse.json({
    totalUsers: uniqueUsers,
    totalConversations,
    totalQuestions,
    questionsLast7Days,
    avgQuestionsPerUser,
    dailyActivity,
    topQuestions,
    recentQuestions,
    mobileApiKey,
  });
}