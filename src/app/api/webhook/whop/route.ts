import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

function verifyWhopSignature(rawBody: string, headerValue: string | null, secret: string): boolean {
  if (!headerValue || !secret) return false;

  // Whop აგზავნის ფორმატს "v1,<hex>" ან "t=...,v1=<hex>" ან პირდაპირ hex-ს
  let receivedSig = headerValue.trim();
  if (receivedSig.includes('v1=')) {
    const match = receivedSig.match(/v1=([a-fA-F0-9]+)/);
    receivedSig = match ? match[1] : '';
  } else if (receivedSig.startsWith('v1,')) {
    receivedSig = receivedSig.slice(3).trim();
  }

  if (!receivedSig) return false;

  const expectedSig = createHmac('sha256', secret).update(rawBody).digest('hex');

  const a = Buffer.from(receivedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length) return false;

  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const secret = process.env.WHOP_WEBHOOK_SECRET;
    if (!secret) {
      console.error('WHOP_WEBHOOK_SECRET is not configured');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    const rawBody = await req.text();
    const signature =
      req.headers.get('x-whop-signature') ||
      req.headers.get('whop-signature') ||
      req.headers.get('webhook-signature');

    if (!verifyWhopSignature(rawBody, signature, secret)) {
      console.warn('LOG - Invalid Whop webhook signature rejected');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const action = body.action as string | undefined;

    if (
      action === 'payment.succeeded' ||
      action === 'membership.go_live' ||
      action === 'subscription.renewed'
    ) {
      const customerEmail = (body.data?.customer_email || body.data?.user?.email || '').trim().toLowerCase();
      if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        return NextResponse.json({ received: true }, { status: 200 });
      }

      const productName = (
        body.data?.product?.name ||
        body.data?.pass?.name ||
        body.data?.plan?.name ||
        ''
      ).toLowerCase();

      let assignedPlan = 'starter';
      if (productName.includes('scale')) {
        assignedPlan = 'scale';
      } else if (productName.includes('pro')) {
        assignedPlan = 'pro';
      } else if (productName.includes('starter')) {
        assignedPlan = 'starter';
      }

      const safeEmailPattern = customerEmail.replace(/[%_]/g, '\\$&');
      const { error: updateError } = await supabase
        .from('users')
        .update({
          is_paid: true,
          plan: assignedPlan,
        })
        .ilike('email', safeEmailPattern);

      if (updateError) {
        console.error('LOG - Supabase webhook update error:', updateError);
        return NextResponse.json({ error: 'db_update_failed' }, { status: 500 });
      }

      try {
        if (process.env.DATAFAST_API_KEY) {
          await fetch('https://datafa.st/api/v1/payments', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.DATAFAST_API_KEY}`,
            },
            body: JSON.stringify({
              amount: (body.data?.amount || body.data?.total || 0) / 100,
              currency: body.data?.currency || 'USD',
              transaction_id: body.data?.id || body.data?.payment_id,
              customer_email: customerEmail,
            }),
          });
        }
      } catch (datafastErr) {
        console.error('LOG - DataFast API error:', datafastErr);
      }
    } else if (action === 'membership.went_terminated' || action === 'payment.failed') {
      const customerEmail = (body.data?.customer_email || body.data?.user?.email || '').trim().toLowerCase();
      if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        const safeEmailPattern = customerEmail.replace(/[%_]/g, '\\$&');
        await supabase
          .from('users')
          .update({
            is_paid: false,
            plan: 'free',
          })
          .ilike('email', safeEmailPattern);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('LOG - Whop webhook catch error:', err);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}