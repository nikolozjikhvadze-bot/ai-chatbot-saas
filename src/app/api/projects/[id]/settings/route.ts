import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';
import { checkRateLimits, getClientIp, rateLimitResponse } from '@/lib/rate-limits';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rl = await checkRateLimits([
      { policy: 'authenticatedRead', key: userId },
      { policy: 'authenticatedRead', key: getClientIp(req) },
    ]);
    if (!rl.success) {
      return rateLimitResponse(rl.retryAfter);
    }

    const { id } = await params;

    const { data, error } = await supabase
      .from('projects')
      .select('id, title, system_prompt, widget_color, welcome_message')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/projects/[id]/settings error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rl = await checkRateLimits([
      { policy: 'authenticatedWrite', key: userId },
      { policy: 'authenticatedWrite', key: getClientIp(req) },
    ]);
    if (!rl.success) {
      return rateLimitResponse(rl.retryAfter);
    }

    const { id } = await params;
    const body = await req.json();
    const { title, system_prompt, widget_color, welcome_message } = body;

    const updates: Record<string, string> = {};
    if (typeof title === 'string' && title.trim()) {
      updates.title = title.trim().slice(0, 120);
    }
    if (typeof system_prompt === 'string') {
      updates.system_prompt = system_prompt.trim().slice(0, 4000);
    }
    if (typeof widget_color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(widget_color)) {
      updates.widget_color = widget_color;
    }
    if (typeof welcome_message === 'string' && welcome_message.trim()) {
      updates.welcome_message = welcome_message.trim().slice(0, 300);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select('id, title, system_prompt, widget_color, welcome_message')
      .single();

    if (error) {
      console.error('PATCH /api/projects/[id]/settings error:', error);
      return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }

    return NextResponse.json({ success: true, project: data });
  } catch (err) {
    console.error('PATCH /api/projects/[id]/settings error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}