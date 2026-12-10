import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(_req: Request, { params }: { params: Promise<{ botId: string }> }) {
  const { botId } = await params;
  const { data } = await supabase
    .from('projects')
    .select('title, widget_color, welcome_message, widget_icon, widget_theme, launcher_shape, widget_position')
    .eq('bot_id', botId)
    .maybeSingle();

  return NextResponse.json(data || {}, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  });
}