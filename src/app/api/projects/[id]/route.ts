import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimits, rateLimitResponse } from "@/lib/rate-limits";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "საჭიროა ავტორიზაცია." }, { status: 401 });
    }

    const rateLimit = await checkRateLimits([
      { policy: "authenticatedWrite", key: userId },
    ]);
    if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

    const { id: projectId } = await context.params;

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('user_id, bot_id')
      .eq('id', projectId)
      .single();

    if (!project) {
      return NextResponse.json({ error: "პროექტი ვერ მოიძებნა." }, { status: 404 });
    }

    if (project.user_id !== userId) {
      return NextResponse.json({ error: "წვდომა აკრძალულია." }, { status: 403 });
    }

    const { error: deleteProjectError } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (deleteProjectError) {
      return NextResponse.json(
        { error: 'პროექტის წაშლა ვერ მოხერხდა' },
        { status: 500 }
      );
    }

    if (project.bot_id) {
      await supabaseAdmin.from('bots').delete().eq('id', project.bot_id);
    }

    return NextResponse.json({ success: true, message: 'პროექტი წარმატებით წაიშალა' });
  } catch (err) {
    return NextResponse.json(
      { error: 'სერვერული შეცდომა წაშლისას' },
      { status: 500 }
    );
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "საჭიროა ავტორიზაცია." }, { status: 401 });
  }

  const rateLimit = await checkRateLimits([
    { policy: "authenticatedRead", key: userId },
  ]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

  const { id } = await context.params;

  const { data: project, error } = await supabaseAdmin
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !project) {
    return NextResponse.json({ error: "პროექტი ვერ მოიძებნა." }, { status: 404 });
  }

  if (project.user_id !== userId) {
    return NextResponse.json({ error: "წვდომა აკრძალულია." }, { status: 403 });
  }

  return NextResponse.json({ success: true, project });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "საჭიროა ავტორიზაცია." }, { status: 401 });
    }

    const rateLimit = await checkRateLimits([
      { policy: "authenticatedWrite", key: userId },
    ]);
    if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

    const { id: projectId } = await context.params;

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from("projects")
      .select("id, user_id, bot_id")
      .eq("id", projectId)
      .maybeSingle();

    if (fetchError || !existing) {
      return NextResponse.json({ error: "პროექტი ვერ მოიძებნა." }, { status: 404 });
    }

    if (existing.user_id !== userId) {
      return NextResponse.json({ error: "წვდომა აკრძალულია." }, { status: 403 });
    }

    const body = await req.json();
    const updatePayload: Record<string, string> = {};

    if (typeof body.title === "string" && body.title.trim()) {
      updatePayload.title = body.title.trim().slice(0, 120);
    }
    if (typeof body.system_prompt === "string") {
      updatePayload.system_prompt = body.system_prompt.trim().slice(0, 4000);
    }
    if (typeof body.widget_color === "string" && /^#[0-9A-Fa-f]{3,8}$/.test(body.widget_color.trim())) {
      updatePayload.widget_color = body.widget_color.trim();
    }
    if (typeof body.welcome_message === "string") {
      updatePayload.welcome_message = body.welcome_message.trim().slice(0, 500);
    }
    if (typeof body.widget_icon === "string" && body.widget_icon.trim()) {
      const iconVal = body.widget_icon.trim();
      if (iconVal.startsWith("data:image/") ? iconVal.length <= 200_000 : iconVal.length <= 32) {
        updatePayload.widget_icon = iconVal;
      }
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: updatedProject, error: updateError } = await supabaseAdmin
      .from("projects")
      .update(updatePayload)
      .eq("id", projectId)
      .select("*")
      .single();

    if (updateError) {
      console.error("Project PATCH error:", updateError);
      return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }

    if (existing.bot_id && typeof body.system_prompt === "string") {
      try {
        await supabaseAdmin
          .from("bots")
          .update({ system_prompt: body.system_prompt.trim().slice(0, 4000) })
          .eq("id", existing.bot_id);
      } catch {
        // non-fatal
      }
    }

    return NextResponse.json({ success: true, project: updatedProject });
  } catch (err) {
    console.error("Project PATCH exception:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}