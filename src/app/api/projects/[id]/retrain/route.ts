import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';
import { checkRateLimits, getClientIp, rateLimitResponse } from '@/lib/rate-limits';
import { safeFetchHtml } from '@/lib/ingest/fetch';
import { IngestError } from '@/lib/ingest/errors';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 15000);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(req);
    const rl = await checkRateLimits([
      { policy: 'ingestHour', key: userId },
      { policy: 'ingestDay', key: userId },
      { policy: 'authenticatedWrite', key: ip },
    ]);
    if (!rl.success) {
      return rateLimitResponse(rl.retryAfter);
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const rawUrl = typeof body.sourceUrl === 'string' ? body.sourceUrl.trim() : '';

    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('id, source_url')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const targetUrl = rawUrl || project.source_url;
    if (!targetUrl) {
      return NextResponse.json(
        { error: 'Please provide a valid public http(s) website URL.' },
        { status: 400 }
      );
    }

    // safeFetchHtml checks DNS + every redirect hop and blocks private ranges.
    let html: string;
    try {
      ({ html } = await safeFetchHtml(targetUrl));
    } catch (err) {
      const message =
        err instanceof IngestError ? err.message : 'Could not fetch that website.';
      return NextResponse.json({ error: message }, { status: 400 });
    }
    const cleanText = stripHtml(html);

    if (cleanText.length < 50) {
      return NextResponse.json(
        { error: 'Not enough readable text found on that page.' },
        { status: 400 }
      );
    }

    const { error: updateError } = await supabase
      .from('projects')
      .update({
        source_url: targetUrl,
        knowledge_base: cleanText,
      })
      .eq('id', id)
      .eq('user_id', userId);

    if (updateError) {
      return NextResponse.json({ error: 'Failed to save knowledge base' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      characters: cleanText.length,
      sourceUrl: targetUrl,
    });
  } catch (err) {
    console.error('POST /api/projects/[id]/retrain error:', err);
    return NextResponse.json({ error: 'Failed to retrain from URL' }, { status: 500 });
  }
}